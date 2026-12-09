import { useCallback, useEffect, useMemo, useState } from 'react'

import { ApiError, callApi, type ApiCallResult } from './api'
import { initTelegram } from './telegram'
import type { TelegramWebAppUser } from './telegram-types'

type Action = 'hello' | 'time'

type ResultState =
  | { kind: 'idle' }
  | { kind: 'loading'; action: Action }
  | { kind: 'ok'; action: Action; result: ApiCallResult }
  | { kind: 'error'; action: Action; message: string; status?: number }

const ACTIONS: Record<Action, { icon: string; title: string; endpoint: string }> = {
  hello: { icon: '👋', title: 'Приветствие', endpoint: 'GET /api/hello' },
  time: { icon: '🕒', title: 'Время сервера', endpoint: 'GET /api/time' },
}

export default function App() {
  const [inTelegram, setInTelegram] = useState(false)
  const [user, setUser] = useState<TelegramWebAppUser | null>(null)
  const [platform, setPlatform] = useState('web')
  const [sdkVersion, setSdkVersion] = useState('—')
  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>('light')
  const [state, setState] = useState<ResultState>({ kind: 'idle' })

  useEffect(() => {
    const wa = initTelegram()
    if (!wa) {
      return
    }

    setInTelegram(Boolean(wa.initData))
    setUser(wa.initDataUnsafe?.user ?? null)
    setPlatform(wa.platform || 'unknown')
    setSdkVersion(wa.version || 'unknown')
    setColorScheme(wa.colorScheme === 'dark' ? 'dark' : 'light')
  }, [])

  const run = useCallback(
    async (action: Action) => {
      setState({ kind: 'loading', action })

      const name = action === 'hello' ? user?.first_name?.trim() : ''
      const query = name ? `?name=${encodeURIComponent(name)}` : ''
      const path = `/api/${action}${query}`

      try {
        const result = await callApi(path)
        setState({ kind: 'ok', action, result })
      } catch (error) {
        if (error instanceof ApiError) {
          setState({
            kind: 'error',
            action,
            message: `${error.message}: ${JSON.stringify(error.body)}`,
            status: error.status,
          })
          return
        }

        const message =
          error instanceof Error
            ? error.name === 'AbortError'
              ? 'Таймаут запроса (10 с)'
              : error.message
            : String(error)

        setState({ kind: 'error', action, message })
      }
    },
    [user],
  )

  const activeAction = state.kind === 'idle' ? null : state.action
  const busy = state.kind === 'loading'

  const displayName = useMemo(() => {
    if (!user) {
      return 'Гость'
    }
    return [user.first_name, user.last_name].filter(Boolean).join(' ')
  }, [user])

  return (
    <main className="app">
      <header className="hero">
        <div className="hero__badge">Telegram Mini App</div>
        <h1 className="hero__title">naak7 Mini App</h1>
        <p className="hero__subtitle">
          Учебный пример: React во фронте, Go в бэкенде, два REST-эндпоинта.
        </p>
      </header>

      <section className="card profile">
        <div className="profile__avatar" aria-hidden="true">
          {user?.photo_url ? (
            <img src={user.photo_url} alt="" />
          ) : (
            <span>{(user?.first_name?.[0] ?? 'Г').toUpperCase()}</span>
          )}
        </div>

        <div className="profile__body">
          <div className="profile__name">{displayName}</div>
          <div className="profile__username">{user?.username ? `@${user.username}` : 'без username'}</div>
        </div>

        <div className="profile__chips">
          <span className={`chip ${inTelegram ? 'chip--ok' : 'chip--warn'}`}>
            {inTelegram ? 'Telegram' : 'браузер'}
          </span>
          <span className="chip">{platform}</span>
          <span className="chip">SDK {sdkVersion}</span>
          <span className="chip">{colorScheme}</span>
        </div>
      </section>

      {!inTelegram && (
        <aside className="banner">
          Открыто в браузере: <code>window.Telegram.WebApp</code> недоступен. Кнопки всё равно
          работают — nginx проксирует <code>/api/</code> в Go-сервис.
        </aside>
      )}

      <section className="actions" aria-label="Запросы к API">
        {(Object.keys(ACTIONS) as Action[]).map((action) => {
          const meta = ACTIONS[action]
          const isLoading = state.kind === 'loading' && state.action === action
          return (
            <button
              key={action}
              type="button"
              className={`action ${activeAction === action ? 'action--active' : ''}`}
              onClick={() => void run(action)}
              disabled={busy}
            >
              <span className="action__icon" aria-hidden="true">
                {isLoading ? <span className="spinner" /> : meta.icon}
              </span>
              <span className="action__text">
                <span className="action__title">{meta.title}</span>
                <code className="action__endpoint">{meta.endpoint}</code>
              </span>
            </button>
          )
        })}
      </section>

      <section className="card result" aria-live="polite">
        <div className="result__head">
          <h2 className="result__title">Ответ API</h2>
          {state.kind === 'ok' && (
            <span className="badge badge--ok">
              {state.result.status} · {state.result.durationMs} мс
            </span>
          )}
          {state.kind === 'error' && (
            <span className="badge badge--error">{state.status ?? 'ошибка'}</span>
          )}
          {state.kind === 'loading' && <span className="badge">запрос…</span>}
        </div>

        {state.kind === 'idle' && (
          <p className="result__placeholder">
            Нажмите кнопку выше — здесь появится JSON-ответ от Go-сервиса.
          </p>
        )}

        {state.kind === 'loading' && <p className="result__placeholder">Ждём ответ от API…</p>}

        {state.kind === 'ok' && (
          <>
            <div className="result__path">
              <code>{state.result.path}</code>
            </div>
            <pre className="result__json">{JSON.stringify(state.result.body, null, 2)}</pre>
          </>
        )}

        {state.kind === 'error' && (
          <>
            <div className="result__path">
              <code>/{state.action}</code>
            </div>
            <p className="result__error">{state.message}</p>
          </>
        )}
      </section>

      <footer className="footer">
        <span>naak7MiniAppSimpleBot</span>
        <span className="footer__dot">•</span>
        <span>Go API + React + nginx</span>
      </footer>
    </main>
  )
}
