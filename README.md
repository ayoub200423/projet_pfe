# FinWise 💚

A full-stack personal finance management application with Duolingo-inspired UI, gamification, and an AI financial assistant.

## Tech Stack

- **Backend:** Laravel 12 + Sanctum (REST API)
- **Frontend:** React 19 + TypeScript + Vite
- **Database:** MySQL (SQLite supported for quick testing)
- **Charts:** Recharts
- **Animations:** Framer Motion

## Features

- 📊 Dashboard with animated charts and count-up stats
- 💰 Income & expense tracking with categories
- 📋 Monthly budgeting with progress bars and alerts
- 🎯 Financial goals with progress tracking
- 💡 Savings insights and investment education
- 🤖 AI financial assistant (OpenAI + smart fallback)
- 🏆 Gamification: XP, streaks, achievements
- 🔔 Notifications for budgets and goals

## Quick Start

### Prerequisites

- PHP 8.2+, Composer
- Node.js 18+, npm
- MySQL (or use SQLite for testing)

### Backend Setup

```bash
cd backend
cp .env.example .env
php artisan key:generate

# For MySQL — create database "finwise" and update .env credentials
# For SQLite — set DB_CONNECTION=sqlite in .env

php artisan migrate --seed
php artisan serve
```

API runs at `http://localhost:8000`

### Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`

### Demo Account

After seeding:
- **Email:** demo@finwise.app
- **Password:** password

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/dashboard` | Dashboard data |
| CRUD | `/api/incomes` | Income management |
| CRUD | `/api/expenses` | Expense tracking |
| CRUD | `/api/budgets` | Budget management |
| CRUD | `/api/goals` | Financial goals |
| GET | `/api/insights/savings` | Savings insights |
| GET | `/api/insights/investments` | Investment education |
| POST | `/api/ai/chat` | AI assistant chat |
| GET | `/api/notifications` | Notifications |
| GET | `/api/achievements` | Achievements |

All authenticated routes require `Authorization: Bearer {token}` header.

## AI Assistant

Set `OPENAI_API_KEY` in `backend/.env` for OpenAI-powered responses. Without it, the app uses intelligent rule-based fallback responses.

## Project Structure

```
finwise/
├── backend/                 # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   ├── Http/Resources/
│   │   ├── Models/
│   │   └── Services/
│   ├── database/migrations/
│   └── database/seeders/
├── frontend/                # React SPA
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── types/
└── README.md
```

## Disclaimer

FinWise provides educational personal finance guidance only. It does not constitute professional financial advice. Consult a licensed financial advisor for investment decisions.
