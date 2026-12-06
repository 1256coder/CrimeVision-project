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
