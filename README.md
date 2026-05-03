# Full-Stack Restaurant Ordering Starter

This project contains a FastAPI backend, MySQL persistence, JWT authentication, role-based access control, and a React/Vite frontend for restaurant ordering workflows.

## What is included

- Customer registration/login and order placement
- Restaurant owner dashboard for restaurants, menu items, and order status updates
- Admin dashboard for users and platform stats
- Single-restaurant North Indian menu with category filters for Breakfast, Main Course, Meals, Snacks, Breads, and Drinks
- Owner email notification hook after each confirmed order
- Automatic order polling so customer and owner screens stay updated while the app is open
- SQLAlchemy models for users, restaurants, menu items, orders, and order items
- Seed data for demo admin, owner, and customer accounts

## Prerequisites

- Python 3.11+
- Node.js 20+
- Optional: Docker Desktop or a local MySQL 8 database

## Backend setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

### Option A: no Docker, local SQLite

Use this for the fastest local demo:

```powershell
cd backend
Copy-Item .env.sqlite.example .env
python seed.py
uvicorn app.main:app --reload
```

This creates `backend/restaurant_dev.db`.

### Option B: Docker and MySQL

Install Docker Desktop first if `docker` is not recognized in PowerShell. After Docker Desktop is installed and running, start MySQL from the repo root:

```powershell
docker compose up -d mysql
```

Create tables and seed demo data:

```powershell
cd backend
Copy-Item .env.example .env
python seed.py
```

Run the API:

```powershell
uvicorn app.main:app --reload
```

API docs will be available at `http://localhost:8000/docs`.

## Frontend setup

```powershell
cd frontend
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```

The frontend will run at `http://localhost:5173`.

## Demo accounts

All seeded accounts use `password123`.

- `admin@example.com`
- `owner@example.com`
- `customer@example.com`

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/restaurants`
- `POST /api/restaurants`
- `GET /api/restaurants/{restaurant_id}/menu`
- `POST /api/restaurants/{restaurant_id}/menu`
- `GET /api/orders`
- `POST /api/orders`
- `PATCH /api/orders/{order_id}/status`
- `GET /api/admin/stats`
- `GET /api/admin/users`

## Notes

The backend currently creates tables at startup for a simple starter workflow. For production, replace that with Alembic migrations and rotate `JWT_SECRET_KEY`.

## Email notifications

Order emails are optional for local development. If `SMTP_HOST` is empty, the backend prints the notification in the API terminal instead of sending it.

To send real email, fill these values in `backend/.env`:

```env
RESTAURANT_OWNER_EMAIL=owner@example.com
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_USERNAME=your-smtp-user
SMTP_PASSWORD=your-smtp-password
SMTP_FROM_EMAIL=orders@yourrestaurant.com
SMTP_USE_TLS=true
```
