# AI Blood Management System

A full-stack blood bank management platform with an AI-powered demand
forecasting microservice.

## Structure

```
ai-blood-management-system/
├── frontend/        React (Vite) app — dashboard, donors, inventory,
│                     requests, forecast, notifications, reports
├── ai-service/       Flask + scikit-learn demand forecasting API
└── docs/             ERD, DFD, Use Case, and Context diagrams
```

## Frontend

- **Stack:** React 18, React Router, Firebase (Auth + Firestore), Recharts, Axios
- **Setup:**
  ```bash
  cd frontend
  npm install
  cp .env.example .env   # fill in your Firebase project credentials
  npm run dev
  ```
- Firestore collections expected: `donors`, `inventory`, `requests`, `notifications`.
- Pages are wired to `services/*.js`, which talk to Firestore directly for
  CRUD data and to the AI service for forecasts.

## AI Service

- **Stack:** Flask, pandas, scikit-learn (RandomForestRegressor), joblib
- **Setup:**
  ```bash
  cd ai-service
  pip install -r requirements.txt
  python train.py     # trains model.pkl from blood_demand.csv
  python app.py        # starts API on http://localhost:8000
  ```
- **Endpoints:**
  - `GET  /health` — service check
  - `POST /predict` — `{ "blood_type": "O+", "days_ahead": 7 }` → forecast array
  - `GET  /history?blood_type=O+` — recent historical demand records

`blood_demand.csv` contains a year of synthetic daily demand per blood type
(seasonal + weekend effects included) so the model trains out of the box.
Replace it with real historical request data for production use.

## Docs

Placeholder diagrams (ERD, DFD, Use Case, Context Diagram) are included as a
starting point — regenerate them with your actual architecture as the system
evolves (e.g. with draw.io, Lucidchart, or dbdiagram.io).

## Suggested next steps

1. Wire up a backend/API layer (Node/Express or Firebase Cloud Functions) if
   you want to keep write access off the client instead of using Firestore
   security rules directly.
2. Add role-based auth (admin vs hospital vs donor) via Firebase custom claims.
3. Add scheduled retraining for the AI service as new demand data comes in.
4. Add PDF/Excel export to the Reports page (jsPDF / SheetJS).
