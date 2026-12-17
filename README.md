# KothaFinder — Kathmandu Valley Room Finder

KothaFinder is a full-stack room and flat rental web application built for Kathmandu, Lalitpur, and Bhaktapur. Seekers can browse moderator-approved listings with zero broker fees, review itemized NPR move-in costs, filter by Kathmandu water schedules and parking, bookmark rooms, and schedule direct visits with property owners.

## Demo & Presentation Link

- **Project Resource / Demo Link**: [Watch / View on Google Drive](https://drive.google.com/file/d/1Z1_ixI5mRDgfA6hFR1bM1RBWQc8r2jAs/view?usp=sharing)
- Direct URL: `https://drive.google.com/file/d/1Z1_ixI5mRDgfA6hFR1bM1RBWQc8r2jAs/view?usp=sharing`

## Key Features

- **Kathmandu Valley Search & Filtering**: Filter by 14 neighborhoods (New Baneshwor, Koteshwor, Lalitpur (Patan), Balkhu, Chabahil, Putalisadak, Maitidevi, Kalanki, Boudha, Lazimpat, Thamel, Maharajgunj, Satdobato, Bhaktapur), room type, rent range, water supply (`24/7`, `Scheduled`, `Tanker/Limited`), parking, and amenities with URL-synced filters.
- **NPR Move-in Cost Calculator**: Shows Monthly Rent, Refundable Security Deposit, Estimated Monthly Utilities, Estimated First Month Total, and `1m` / `3m` / `6m` / `12m` stay totals.
- **Role-Based Workflows**:
  - **Seeker**: Save rooms, send viewing requests with preferred dates, and unlock owner phone numbers when accepted.
  - **Owner**: Create, edit, toggle occupancy, delete listings, and accept/decline incoming viewing requests with replies.
  - **Admin**: Moderate `pending` / `approved` / `rejected` listings with moderator feedback notes, delete listings, and verify property owners.
- **Security**: Express 5 + PostgreSQL (`pg`) with parameterized queries (`$1`, `$2`), `bcryptjs` password hashing, and JWT stored in `httpOnly` cookies.

## Tech Stack

- **Backend**: Node.js, Express 5 (ES Modules), PostgreSQL (`pg`), `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `cors`
- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router v7
- **API Testing**: Postman Local View (`postman/collections/KothaFinder API/`)

## Local Setup (macOS)

### 1. Backend (Port `8000`)

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your PostgreSQL credentials (`DB_HOST`, `DB_PORT=5432`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=kothafinder_db`) and `JWT_SECRET`, then start the server:

```bash
npm run dev
```

Database helper scripts (inside `backend/`):
- `npm run db:users` — display all users in PostgreSQL
- `npm run db:reset` — drop tables, recreate schema, and re-seed Kathmandu data

### 2. Frontend (Port `5173`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@ktmrooms.com` | `Admin@12345` |
| Owner (Verified) | `sita.owner@ktmrooms.com` | `Owner@12345` |
| Owner (Unverified) | `ram.owner@ktmrooms.com` | `Owner@12345` |
| Seeker | `student@ktmrooms.com` | `Seeker@12345` |

## API Endpoints Overview

- `GET /` — API index
- `GET /api/health` — Health check
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/rooms`, `GET /api/rooms/my`, `GET /api/rooms/:id`, `POST /api/rooms`, `PUT /api/rooms/:id`, `PATCH /api/rooms/:id/availability`, `DELETE /api/rooms/:id`
- `GET /api/saved`, `POST /api/saved/:roomId`, `DELETE /api/saved/:roomId`
- `POST /api/inquiries`, `GET /api/inquiries/sent`, `GET /api/inquiries/received`, `PATCH /api/inquiries/:id`
- `GET /api/admin/stats`, `GET /api/admin/rooms`, `PATCH /api/admin/rooms/:id/moderate`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/verify`
