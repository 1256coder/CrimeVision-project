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
