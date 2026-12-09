# simple-min-app-front

Фронтенд учебного Telegram Mini App `naak7MiniAppSimpleBot`.

React 19 + TypeScript + Vite. В проде собирается в Docker-образ с nginx;
`/api/` проксируется в Go-бэкенд (`http://api:8080`).

## Что внутри

- `index.html` — подключает официальный SDK `https://telegram.org/js/telegram-web-app.js`
- `src/telegram.ts` — `ready()`, `expand()`, применение темы Telegram к CSS-переменным
- `src/App.tsx` — две кнопки: `GET /api/hello` и `GET /api/time`, показ JSON-ответа
- `src/api.ts` — fetch с таймаутом 10 с
- `nginx.conf` — SPA + прокси `/api/` + `/healthz`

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

## Требования Telegram

Mini App открывается только по **HTTPS** с валидным сертификатом.
Для локальной проверки нужен туннель; адрес записывается в `APP_URL`
бэкенда, и бот отдаёт кнопку `web_app` с этим адресом.
