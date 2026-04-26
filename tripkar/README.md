# TripKar Backend — Django + DRF

AI-powered trip planning API built with Django REST Framework, PostgreSQL, Redis, and Celery.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Framework  | Django 4.2 + Django REST Framework  |
| Auth       | SimpleJWT (access + refresh tokens) |
| Database   | PostgreSQL 16                       |
| Cache      | Redis 7                             |
| Queue      | Celery + Redis broker               |
| AI         | Anthropic Claude API                |
| Payments   | Razorpay                            |
| Containers | Docker + Docker Compose             |

---

## Project Structure

```
tripkar-backend/
├── manage.py
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── tripkar/                  # Django project
│   ├── settings.py
│   ├── urls.py
│   ├── celery.py
│   └── exceptions.py
└── apps/
    ├── users/                # Auth, profile, JWT
    ├── trips/                # Trip CRUD, budget
    ├── chat/                 # Claude AI, tasks
    └── payments/             # Razorpay integration
```

---

## Quick Start (Local without Docker)

### 1. Clone and setup environment

```bash
cd tripkar-backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your values
```

### 3. Start PostgreSQL and Redis

```bash
# Make sure PostgreSQL is running locally
# Make sure Redis is running locally
```

### 4. Run migrations

```bash
python manage.py migrate
python manage.py createsuperuser
```

### 5. Start development server

```bash
python manage.py runserver
```

---

## Quick Start (Docker — Recommended)

```bash
# Copy environment file
cp .env.example .env

# Start all services (PostgreSQL + Redis + Django + Celery)
docker-compose up --build

# In a new terminal — run migrations
docker-compose exec api python manage.py migrate
docker-compose exec api python manage.py createsuperuser
```

---

## API Endpoints

### Auth
| Method | Endpoint                      | Description              |
|--------|-------------------------------|--------------------------|
| POST   | `/api/auth/register/`         | Register new user        |
| POST   | `/api/auth/login/`            | Login, get JWT tokens    |
| POST   | `/api/auth/logout/`           | Blacklist refresh token  |
| POST   | `/api/auth/token/refresh/`    | Get new access token     |
| GET    | `/api/auth/me/`               | Get current user profile |
| PATCH  | `/api/auth/me/`               | Update profile           |
| POST   | `/api/auth/change-password/`  | Change password          |

### Trips
| Method | Endpoint                              | Description              |
|--------|---------------------------------------|--------------------------|
| GET    | `/api/trips/`                         | List user's trips        |
| POST   | `/api/trips/`                         | Create new trip          |
| GET    | `/api/trips/<id>/`                    | Get trip detail          |
| PATCH  | `/api/trips/<id>/`                    | Update trip              |
| DELETE | `/api/trips/<id>/`                    | Delete trip              |
| POST   | `/api/trips/<id>/save_itinerary/`     | Save AI itinerary        |
| GET    | `/api/trips/<id>/budget/`             | Get budget breakdown     |

### Chat (AI)
| Method | Endpoint                          | Description               |
|--------|-----------------------------------|---------------------------|
| POST   | `/api/chat/message/`              | Send message to Claude AI |
| POST   | `/api/chat/generate/`             | Generate full itinerary   |
| GET    | `/api/chat/history/<trip_id>/`    | Get chat history          |

### Payments
| Method | Endpoint                      | Description               |
|--------|-------------------------------|---------------------------|
| POST   | `/api/payments/create-order/` | Create Razorpay order     |
| POST   | `/api/payments/verify/`       | Verify payment signature  |
| POST   | `/api/payments/webhook/`      | Razorpay webhook handler  |

---

## Celery Tasks

```bash
# Start Celery worker
celery -A tripkar worker --loglevel=info

# Start Celery beat (scheduled tasks)
celery -A tripkar beat --loglevel=info
```

Scheduled tasks:
- `cleanup_draft_trips` — daily, removes drafts older than 30 days
- `warm_popular_routes_cache` — every 6 hours, pre-warms Redis

---

## Environment Variables

See `.env.example` for all required variables.

Key variables:
- `SECRET_KEY` — Django secret key
- `ANTHROPIC_API_KEY` — Claude AI API key
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — Razorpay credentials
- `DB_*` — PostgreSQL connection details
- `REDIS_URL` — Redis connection URL

---

## Admin Panel

Visit `http://localhost:8000/admin/` after creating a superuser.