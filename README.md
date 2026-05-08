# Lead Radar 🎯

AI-инструмент для поиска горячих лидов в TikTok, Instagram, YouTube, Reddit.

## Стек

- **Бэкенд**: Python + FastAPI
- **Фронтенд**: React + Vite
- **AI-анализ**: Claude API (Anthropic)
- **Данные**: ScrapeCreators API

---

## Локальный запуск

### Бэкенд
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Откроется: http://localhost:8000/docs (Swagger UI)

### Фронтенд
```bash
cd frontend
npm install
cp .env.example .env
# В .env оставь VITE_API_URL=http://localhost:8000 для локалки
npm run dev
```

Откроется: http://localhost:5173

---

## Деплой на Railway (бэкенд)

1. Зайди на https://railway.app → New Project → Deploy from GitHub
2. Выбери репозиторий, укажи папку `backend/`
3. Railway автоматически обнаружит Python и установит зависимости
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Скопируй URL вида `https://lead-radar-production.up.railway.app`

## Деплой фронтенда на Vercel

1. Зайди на https://vercel.com → New Project → Import из GitHub
2. Root Directory: `frontend`
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Environment Variables:
   ```
   VITE_API_URL = https://lead-radar-production.up.railway.app
   ```
6. Deploy → получи URL вида `https://lead-radar.vercel.app`

---

## Переменные окружения

### Бэкенд (Railway)
Пока не нужны — пользователи сами вводят ключи через интерфейс.

В проде добавь:
```
SECRET_KEY=твой_секретный_ключ
DATABASE_URL=postgresql://... (если перейдёшь на PostgreSQL)
```

### Фронтенд (Vercel)
```
VITE_API_URL=https://your-backend.railway.app
```

---

## Переход на PostgreSQL (для прода)

Сейчас данные хранятся в памяти (сбрасываются при рестарте).
Для продакшена добавь PostgreSQL на Railway:

1. Railway → Add Service → PostgreSQL
2. Установи `psycopg2-binary asyncpg sqlalchemy` в requirements.txt
3. Замени словари `users_db` и `scans_db` на SQLAlchemy модели

---

## API Endpoints

| Method | Path | Описание |
|--------|------|----------|
| POST | /auth/register | Регистрация |
| POST | /auth/login | Вход |
| GET | /auth/me | Текущий пользователь |
| POST | /auth/keys | Сохранить API ключи |
| POST | /scan | Запустить сканирование |
| GET | /scans | История сканирований |
| GET | /scans/{id} | Конкретный скан |
| POST | /leads/{scan_id}/{lead_id}/save | Сохранить лид |
| POST | /leads/{scan_id}/{lead_id}/ignore | Игнорировать лид |
| GET | /leads/saved | Сохранённые лиды |
| POST | /script | Генерировать скрипт |
| GET | /health | Статус сервера |

---

## Монетизация

**Free план**: 3 сканирования/день  
**Pro план**: 100 сканирований/день — $49/мес

Для приёма платежей подключи Stripe или ЮКасса.

---

## Структура проекта

```
lead-radar/
├── backend/
│   ├── main.py          # FastAPI приложение
│   ├── requirements.txt
│   ├── Procfile         # для Railway/Heroku
│   └── railway.json     # конфиг Railway
└── frontend/
    ├── src/
│   │   ├── App.jsx      # главный компонент
│   │   └── main.jsx     # entry point
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── .env.example
```
