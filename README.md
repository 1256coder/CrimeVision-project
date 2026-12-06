# CrimeVision

CrimeVision is a web application for visualizing, analyzing and predicting crime data. It gives users a dashboard with crime statistics, interactive maps, AI-based crime predictions, a safest-path finder, community crime reports and tools for managing crime records.

Built for SEL-311 Software Construction, Bahria University Islamabad, Fall 2026.

## Features

- Dashboard with role-based access
- Analytics charts: crimes by type, area, trend, time of day, victim and criminal age
- Hotspot and AI crime pattern predictions (Google Gemini)
- Safest path calculation between two locations
- Community crime reports with comments
- Data management for crimes, criminals, victims and stations

## Technology Used

**Frontend**
- React 19, Vite, Tailwind CSS
- React Router, Recharts, Leaflet and React-Leaflet (with heat map)
- Supabase JS client for login and registration

**Backend**
- Node.js and Express 5
- Supabase (PostgreSQL) for crime records
- MongoDB for community reports and comments
- Redis (ioredis) for caching AI predictions
- Google Gemini API for predictions
- OpenRouteService API for route calculation

## How to Install and Run

### Requirements
- Node.js 18 or newer and npm
- Accounts and keys for Supabase, MongoDB, Redis, Google Gemini and OpenRouteService

### 1. Clone the repository
```bash
git clone https://github.com/1256coder/CrimeVision-project.git
cd CrimeVision-project
```

### 2. Start the backend
```bash
cd backend
npm install
cp .env.example .env
```
Open `.env` and fill in your own values (see the table in the Database Setup section), then run:
```bash
npm start
```
The API runs at http://localhost:3000.

### 3. Start the frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `frontend/.env`. The app opens at http://localhost:4000. The frontend sends its API requests to http://localhost:3000 (set in `frontend/src/utils/apiConfig.js`), so keep the backend running.

Never commit `.env` files. They are listed in `.gitignore`.

## Database Setup

CrimeVision uses three data stores.

### Supabase (PostgreSQL)
Create a Supabase project and add these tables:

| Table | Purpose |
|---|---|
| `crimes` | Crime records |
| `criminals` | Criminal records |
| `victims` | Victim records |
| `crime_criminal` | Links crimes to criminals |
| `crime_victim` | Links crimes to victims |
| `areas` | Areas and locations |
| `stations` | Police stations |

The backend also calls a database function named `insert_crime_with_relations` to add a crime together with its criminals and victims in one step. Copy the project URL and the API key from Supabase Settings, then place them in `SUPABASE_URL` and `SUPABASE_KEY`.

### MongoDB
Create a MongoDB database (Atlas or local) and set `MONGODB_URL`. The backend uses two collections, which MongoDB creates automatically on first use:
- `community_reports`
- `report_comments`

### Redis
Set `REDIS_URL` to a Redis instance. Redis caches AI prediction results, and each cached entry expires after 24 hours by default.

### Environment variables (backend)

| Variable | Description |
|---|---|
| `PORT` | Server port (default 3000) |
| `SUPABASE_URL`, `SUPABASE_KEY` | Supabase project connection |
| `MONGODB_URL` | MongoDB connection string |
| `REDIS_URL` | Redis connection string |
| `GEMINI_API_KEY` | Google Gemini API key |
| `ORS_API_KEY` | OpenRouteService API key |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |

## Backend API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/crimes`, `/api/criminals`, `/api/victims` | Crime, criminal and victim records |
| GET | `/api/areas`, `/api/stations`, `/api/crime-locations` | Areas, stations and crime locations |
| GET | `/api/community-reports` | Community reports |
| GET | `/api/community-reports/:id/comments` | Comments on a report |
| GET | `/api/analytics/...` | Analytics: `crimes-by-type`, `crimes-by-area`, `crimes-trend`, `crime-time-distribution`, `crimes-vs-arrests`, `victim-age-distribution`, `criminal-age-distribution`, `crime-area-correlation` |
| POST | `/api/ai/predict-crime-patterns` | Generate AI crime predictions |
| GET | `/api/ai/cached-predictions` | Read cached predictions |
| POST | `/api/ai/refresh-predictions` | Refresh cached predictions |
| POST | `/api/calculate-safest-path` | Calculate the safest route |

## Members

| Name | GitHub | Contribution |
|---|---|---|
| Taha Ali | [1256coder](https://github.com/1256coder) | Backend, database setup and documentation |
| Ishan | [Ishandev2709](https://github.com/Ishandev2709) | Frontend |

## Project History

The base code of CrimeVision was developed before this repository was created. It was imported into this repository in stages, and the commits show the files added in each stage together with the improvements, tests and documentation added afterwards. Weekly progress is recorded in `PROGRESS_LOG.md`.
