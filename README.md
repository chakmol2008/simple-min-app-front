# simple-min-app-front

Фронтенд учебного Telegram Mini App `naak7MiniAppSimpleBot`.

React 19 + TypeScript + Vite. В проде собирается в Docker-образ с nginx
(в основном проекте) или статикой на GitHub Pages.

## Что внутри

- `index.html` — подключает официальный SDK `https://telegram.org/js/telegram-web-app.js`
- `src/telegram.ts` — `ready()`, `expand()`, применение темы Telegram к CSS-переменным
- `src/App.tsx` — две кнопки: `GET /api/hello` и `GET /api/time`, показ JSON-ответа
- `src/api.ts` — fetch с таймаутом 10 с и настраиваемым `VITE_API_BASE`
- `nginx.conf` — SPA + прокси `/api/` + `/healthz` (для Docker-варианта)
- `.github/workflows/pages.yml` — сборка и деплой на GitHub Pages

## Локальная разработка

Нужен Node.js 22+:

```bash
npm install
npm run dev
```

По умолчанию Vite не проксирует API. Если бэкенд уже запущен в Docker
(`http://localhost:8110`):

```bash
VITE_API_PROXY=http://localhost:8110 npm run dev
```

В PowerShell:

```powershell
$env:VITE_API_PROXY = 'http://localhost:8110'
npm run dev
```

Открыть в браузере: http://localhost:5173 — приложение покажет баннер
«Открыто в браузере», потому что `window.Telegram.WebApp` доступен только
внутри Telegram.

## Сборка Docker-образа

```bash
docker build -t simple-min-app-front .
docker run --rm -p 8111:80 simple-min-app-front
```

Образ используется из `docker-compose.yml` бэкенда (`naak7_miniapp_simple`).
Там же nginx-прокси находит сервис `api` по имени в сети `local_dev_net`.

## GitHub Pages

Сайт: https://chakmol2008.github.io/simple-min-app-front/

Деплой делает workflow `.github/workflows/pages.yml` при пуше в `main`.
В настройках репозитория должно быть:

**Settings → Pages → Build and deployment → Source: GitHub Actions**

Сборка использует:

- `VITE_BASE=/simple-min-app-front/` — сайт живёт в подкаталоге `github.io`
  (задаётся в workflow);
- `VITE_API_BASE` — публичный HTTPS-адрес Go API (туннель). Хранится в
  `.env.production` и коммитится, чтобы Pages собирался без ручных настроек.
  Переменная репозитория `VITE_API_BASE` (Settings → Secrets and variables →
  Actions → Variables) при наличии переопределяет файл.

После изменения адреса API запушьте `main` (или запустите workflow вручную:
Actions → Deploy frontend to GitHub Pages → Run workflow).

Важно: Pages отдаёт уже собранные файлы. Пуш «сырых» исходников (`src/*.tsx`)
ничего не даст — браузер не умеет исполнять TypeScript, нужен билд.

## Требования Telegram

Mini App открывается только по **HTTPS** с валидным сертификатом.
GitHub Pages подходит для фронта, но API должен быть доступен публично —
для этого используется ngrok (бесплатный dev domain `*.ngrok-free.dev`).
Адрес API укажите в `VITE_API_BASE` (`.env.production`), а на бэкенде
разрешите origin Pages в `CORS_ALLOWED_ORIGINS` и заголовки
`ngrok-skip-browser-warning`, `bypass-tunnel-reminder` в CORS.
