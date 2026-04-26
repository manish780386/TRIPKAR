# TripKar — AI-Powered Travel Planner for India

> Plan your perfect Indian trip with AI. Just say "Delhi to Goa, 4 days, ₹15k" and TripKar builds your complete itinerary — budget, hotels, routes, weather — everything in one place.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [API Keys You Need](#api-keys-you-need)
- [Running the Project](#running-the-project)
- [API Endpoints Reference](#api-endpoints-reference)
- [Free Trips + Paywall Logic](#free-trips--paywall-logic)
- [Folder Structure Details](#folder-structure-details)
- [Common Issues](#common-issues)
- [Production Deployment](#production-deployment)

---

## Project Overview

TripKar is a full-stack AI travel planning application built specifically for Indian travelers. Users can describe their trip in plain English or Hindi, and the AI generates a complete day-by-day itinerary with budget breakdown, hotel suggestions, hidden gems, and weather info.

**Business Model:**
- 5 free AI-generated trips per user (no credit card required)
- After 5 trips, a paywall appears offering Pro (₹199/trip) or Team (₹499/month) plans
- Payments handled via Razorpay (India-first)

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework and build tool |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| React Router v6 | Client-side routing |
| Zustand | Global state management (auth + trip counter) |
| React Query | Server state, caching, background refetch |
| React Hook Form + Zod | Form handling and validation |
| Axios | HTTP client with JWT interceptors |
| i18next | English + Hindi language support |
| Recharts | Budget pie chart |
| Lucide React | Icons |
| React Hot Toast | Notifications |

### Backend
| Technology | Purpose |
|---|---|
| Django 4.2 | Web framework |
| Django REST Framework | REST API |
| SimpleJWT | JWT authentication (access + refresh tokens) |
| PostgreSQL 16 | Primary database |
| Redis 7 | Caching + Celery broker |
| Celery | Async background tasks |
| Anthropic Claude API | AI itinerary generation |
| Razorpay | Payment processing |
| Docker + Docker Compose | Containerization |
| Gunicorn + Whitenoise | Production serving |

---

## Project Structure

```
tripkar/
│
├── tripkar-final/              ← React Frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx            ← App entry point
│       ├── App.jsx             ← Routes + global PaywallModal
│       ├── i18n.js             ← EN + HI translations
│       ├── index.css           ← Global styles + animations
│       ├── api/
│       │   ├── axios.js        ← JWT interceptors + token refresh queue
│       │   └── trips.js        ← All API call functions
│       ├── store/
│       │   ├── authStore.js    ← User auth state (Zustand + persist)
│       │   └── tripStore.js    ← Free trips counter + paywall state
│       ├── hooks/
│       │   └── useReveal.js    ← Scroll reveal animation hook
│       ├── components/
│       │   ├── Navbar.jsx      ← Navigation + free trips badge
│       │   ├── PaywallModal.jsx ← Razorpay payment modal
│       │   └── ProtectedRoute.jsx
│       └── pages/
│           ├── HomePage.jsx    ← Landing page
│           ├── LoginPage.jsx   ← Login form
│           ├── RegisterPage.jsx ← Register form
│           ├── ChatPage.jsx    ← AI chat interface
│           ├── DashboardPage.jsx ← User trips dashboard
│           └── TripDetailPage.jsx ← Full itinerary view
│
└── tripkar-backend/            ← Django Backend
    ├── manage.py
    ├── requirements.txt
    ├── Dockerfile
    ├── docker-compose.yml
    ├── .env.example
    ├── tripkar/
    │   ├── settings.py         ← Django settings
    │   ├── urls.py             ← Root URL config
    │   ├── celery.py           ← Celery app
    │   └── exceptions.py       ← Custom error handler
    └── apps/
        ├── users/              ← Auth, profile, JWT
        ├── trips/              ← Trip CRUD, budget
        ├── chat/               ← Claude AI integration
        └── payments/           ← Razorpay integration
```

---

## Features

### For Users
- **AI Itinerary Generator** — Describe your trip in plain language, get a complete day-wise plan
- **Smart Budget Calculator** — Real-time cost breakdown for transport, hotel, food
- **Offline Mode** — Trip plan saved to device, works without internet
- **Hidden Gems** — Local recommendations beyond standard tourist spots
- **Weather + Best Time Alerts** — Know when to visit each destination
- **WhatsApp Share** — Share your full plan in one tap
- **English + Hindi Support** — Full bilingual interface

### For Business
- **5 Free Trips** — Users can generate 5 complete itineraries before hitting the paywall
- **Razorpay Payments** — Pro (₹199/trip) and Team (₹499/month) plans
- **Hotel + Flight Affiliate Links** — Revenue from bookings
- **Travel Insurance Affiliate** — Additional revenue stream

---

## Prerequisites

Make sure you have these installed before starting:

| Tool | Minimum Version | Download |
|---|---|---|
| Node.js | 18.x | https://nodejs.org |
| Python | 3.12 | https://python.org |
| Docker Desktop | Latest | https://docker.com/products/docker-desktop |
| Git | Any | https://git-scm.com |

---

## Environment Setup

### Backend `.env` file

Navigate to `tripkar-backend/` and create a `.env` file:

```bash
cd tripkar-backend
cp .env.example .env
```

Open `.env` and fill in the values:

```env
# Django
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0

# PostgreSQL — these match docker-compose.yml, do not change for local dev
DB_NAME=tripkar_db
DB_USER=tripkar_user
DB_PASSWORD=tripkar_pass
DB_HOST=localhost
DB_PORT=5432

# Redis — change localhost to "redis" if using Docker
REDIS_URL=redis://localhost:6379/0
CELERY_BROKER_URL=redis://localhost:6379/1
CELERY_RESULT_BACKEND=redis://localhost:6379/2

# Claude AI — see "API Keys You Need" section below
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxx

# Razorpay — see "API Keys You Need" section below
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxx

# JWT
JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env` file

Navigate to `tripkar-final/` and create a `.env` file:

```bash
cd tripkar-final
```

Create `.env` with this content:

```env
VITE_API_URL=http://localhost:8000/api
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
```

---

## API Keys You Need

> **Important:** This project currently has placeholder values for API keys. You must obtain your own keys before the app will work. All external APIs used in this project are listed below with instructions on how to get them.

---

### 1. Anthropic Claude API Key (Required for AI)

**What it does:** Powers the AI itinerary generation. Without this key, the chat and trip generation features will not work.

**Is it free?** No. Claude API is paid. However, you only pay for what you use.
- `claude-sonnet-4-6`: $3 per million input tokens
- `claude-haiku-4-5`: $0.80 per million input tokens (recommended for saving costs)
- Estimated cost: ~$0.01 per itinerary with Haiku model
- $5 credit lasts approximately 500+ itineraries

**How to get it:**
1. Go to https://console.anthropic.com
2. Sign up or log in
3. Go to **Billing** → Add a payment method → Load minimum $5
4. Go to **API Keys** → Click **Create Key**
5. Name it `tripkar-dev`
6. Copy the key — it looks like `sk-ant-api03-...`
7. Paste it in `tripkar-backend/.env` as `ANTHROPIC_API_KEY`

**To reduce cost** — change the model in `apps/chat/services.py`:
```python
# Line: self.model = "claude-sonnet-4-6"
# Change to:
self.model = "claude-haiku-4-5-20251001"
```

---

### 2. Razorpay API Keys (Required for Payments)

**What it does:** Handles the payment flow when users upgrade from free to Pro or Team plan. Without this, the paywall modal will not be able to process payments.

**Is it free?** Yes to create an account and test. Razorpay charges 2% per transaction on live payments. Test mode is completely free.

**How to get it:**
1. Go to https://razorpay.com
2. Sign up for a free account
3. Complete basic KYC (email + phone verification)
4. Go to **Settings** → **API Keys** → **Generate Test Key**
5. You will get two values:
   - `Key ID` — looks like `rzp_test_xxxxxxxxxxxxxxxx`
   - `Key Secret` — a random string
6. Paste them in `tripkar-backend/.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=your-secret-here
   ```
7. Also paste the Key ID in `tripkar-final/.env`:
   ```env
   VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxx
   ```

**Note:** Use test keys during development. Switch to live keys only when deploying to production.

---

### 3. Google Maps API (Optional — for map features)

**What it does:** Shows trip routes and location markers on a map inside the trip detail view.

**Is it free?** Google gives $200 free credit per month which covers approximately 40,000 map loads. For an MVP this is effectively free.

**How to get it:**
1. Go to https://console.cloud.google.com
2. Create a new project
3. Go to **APIs & Services** → **Enable APIs** → Enable **Maps JavaScript API** and **Places API**
4. Go to **Credentials** → **Create Credentials** → **API Key**
5. Copy the key
6. Add it to `tripkar-final/.env`:
   ```env
   VITE_GOOGLE_MAPS_KEY=AIza-xxxxxxxxxxxxxxxx
   ```

**Note:** Map features are not yet wired up in the current frontend code. This key is for future implementation.

---

### 4. Django Secret Key (Required)

**What it does:** Used by Django for cryptographic signing of cookies, sessions, and tokens. Every Django project needs a unique one.

**Is it free?** Yes — you generate it yourself.

**How to generate:**
```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Copy the output and paste it in `.env`:
```env
SECRET_KEY=your-generated-key-here
```

---

### Summary Table

| API Key | Required? | Free? | Where to Get |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ Yes | ❌ Paid (~$5 minimum) | https://console.anthropic.com |
| `RAZORPAY_KEY_ID` + `SECRET` | ✅ Yes (for payments) | ✅ Free for testing | https://razorpay.com |
| `SECRET_KEY` (Django) | ✅ Yes | ✅ Self-generated | Run python command above |
| `VITE_RAZORPAY_KEY_ID` | ✅ Yes (frontend) | ✅ Same as above | Same Razorpay dashboard |
| Google Maps API | ❌ Optional | ✅ Free tier available | https://console.cloud.google.com |

---

## Running the Project

### Step 1 — Start Backend (Docker)

Open **Terminal 1:**

```bash
cd tripkar-backend

# Start PostgreSQL + Redis + Django + Celery
docker-compose up --build
```

Wait until you see:
```
tripkar_api | [INFO] Listening at: http://0.0.0.0:8000
```

### Step 2 — Run Migrations

Open **Terminal 2** (keep Terminal 1 running):

```bash
cd tripkar-backend

# Create all database tables
docker-compose exec api python manage.py migrate

# Create an admin user (optional)
docker-compose exec api python manage.py createsuperuser
```

### Step 3 — Start Frontend

Open **Terminal 3:**

```bash
cd tripkar-final

# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

### Step 4 — Open the App

| URL | What it is |
|---|---|
| http://localhost:5173 | TripKar App |
| http://localhost:8000/api | Django REST API |
| http://localhost:8000/admin | Django Admin Panel |

---

## API Endpoints Reference

### Authentication

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/auth/register/` | Create new account | No |
| POST | `/api/auth/login/` | Login, get JWT tokens | No |
| POST | `/api/auth/logout/` | Blacklist refresh token | Yes |
| POST | `/api/auth/token/refresh/` | Get new access token | No |
| GET | `/api/auth/me/` | Get current user profile | Yes |
| PATCH | `/api/auth/me/` | Update name or language | Yes |
| POST | `/api/auth/change-password/` | Change password | Yes |

### Trips

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| GET | `/api/trips/` | List all user trips | Yes |
| POST | `/api/trips/` | Create new trip | Yes |
| GET | `/api/trips/<id>/` | Get trip with full itinerary | Yes |
| PATCH | `/api/trips/<id>/` | Update trip details | Yes |
| DELETE | `/api/trips/<id>/` | Delete trip | Yes |
| POST | `/api/trips/<id>/save_itinerary/` | Save AI itinerary to trip | Yes |
| GET | `/api/trips/<id>/budget/` | Get budget breakdown | Yes |

### Chat (AI)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/chat/message/` | Send message to Claude AI | Yes |
| POST | `/api/chat/generate/` | Generate full structured itinerary | Yes |
| GET | `/api/chat/history/<trip_id>/` | Get chat history for a trip | Yes |

### Payments

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/payments/create-order/` | Create Razorpay order | Yes |
| POST | `/api/payments/verify/` | Verify payment signature | Yes |
| POST | `/api/payments/webhook/` | Razorpay webhook handler | No |

---

### Example API Requests

**Register a new user:**
```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{"name": "Rahul Sharma", "email": "rahul@example.com", "password": "mypassword123"}'
```

**Expected response:**
```json
{
  "success": true,
  "user": { "id": "...", "name": "Rahul Sharma", "email": "rahul@example.com", "plan": "free" },
  "access": "eyJ...",
  "refresh": "eyJ..."
}
```

**Send a chat message:**
```bash
curl -X POST http://localhost:8000/api/chat/message/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-access-token" \
  -d '{"message": "Delhi to Goa, 4 days, 15000 budget", "history": []}'
```

---

## Free Trips + Paywall Logic

### How it works

1. Every new user gets **5 free AI-generated trips**
2. The counter is tracked in `localStorage` via Zustand (`tripStore.js`)
3. Every time a user sends a message to the AI or generates a full itinerary, `incrementFreeTrips()` is called
4. When `freeTripsUsed >= 5`, the `PaywallModal` automatically opens
5. After successful Razorpay payment, `unlockPremium()` is called which resets the counter and sets `isPremium: true` in `authStore`
6. Premium users (`plan: "pro"` or `plan: "team"`) bypass the counter check entirely

### Files involved

| File | Role |
|---|---|
| `src/store/tripStore.js` | Stores `freeTripsUsed` count in localStorage |
| `src/store/authStore.js` | Stores `isPremium` flag after payment |
| `src/components/PaywallModal.jsx` | Shows plan options + Razorpay checkout |
| `src/components/Navbar.jsx` | Shows "X/5 free trips" badge |
| `src/pages/ChatPage.jsx` | Calls `canGenerateFree()` before every AI call |
| `apps/payments/views.py` | Verifies payment and upgrades `user.plan` in database |

### To change the free trip limit

Open `src/store/tripStore.js` and change:
```js
const FREE_LIMIT = 5;   // change this number
```

---

## Folder Structure Details

### Frontend State Management

```
authStore.js
  ├── user          — full user object from backend
  ├── accessToken   — JWT access token (15 min)
  ├── refreshToken  — JWT refresh token (7 days)
  ├── isAuthenticated
  ├── isPremium     — true if plan is pro or team
  └── isHydrated    — true after localStorage is restored

tripStore.js
  ├── freeTripsUsed  — count of free trips used (in localStorage)
  ├── showPaywall    — whether paywall modal is visible
  ├── canGenerateFree() — returns true if trips left > 0 or isPremium
  └── freeTripsLeft()   — how many free trips remain
```

### Backend App Structure

```
apps/users/    → Custom User model, JWT auth, profile
apps/trips/    → Trip CRUD, BudgetItem, ChatMessage models
apps/chat/     → Claude API call, Redis caching, Celery tasks
apps/payments/ → Razorpay order creation, signature verification, webhook
```

---

## Common Issues

### `ANTHROPIC_API_KEY` is missing or invalid
The chat will return a 503 error. Make sure your key starts with `sk-ant-api03-` and is correctly pasted in `.env`.

### `docker-compose` not found
Try `docker compose` (without hyphen) — newer Docker versions use this format.

### Port 8000 already in use
```bash
# macOS / Linux
lsof -ti:8000 | xargs kill -9

# Windows
netstat -ano | findstr :8000
taskkill /PID <pid> /F
```

### Port 5432 already in use (local PostgreSQL conflict)
```bash
# macOS
brew services stop postgresql

# Linux
sudo systemctl stop postgresql
```

### Frontend cannot connect to backend
Make sure `VITE_API_URL=http://localhost:8000/api` is in `tripkar-final/.env` and Docker is running.

### Migrations fail on fresh start
```bash
docker-compose exec api python manage.py migrate --run-syncdb
```

---

## Production Deployment

Before going live, update these values in `tripkar-backend/.env`:

```env
DEBUG=False
SECRET_KEY=<long-random-string>
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com
FRONTEND_URL=https://yourdomain.com
DB_HOST=your-production-db-host
REDIS_URL=redis://your-production-redis:6379/0
```

Switch Razorpay from test keys to live keys:
```env
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-live-secret
```

Build the frontend for production:
```bash
cd tripkar-final
npm run build
# Output goes to /dist — deploy to Vercel, Netlify, or serve via Nginx
```

---

## License

MIT License — free to use, modify, and distribute.

---

## Contact

Built with ❤️ in India · Powered by Claude AI · Payments by Razorpay
