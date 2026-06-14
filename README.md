# Smart Credit Limit Recommender — Full-Stack

React + Vite frontend connected to a Flask REST API backend.  
The API mirrors the exact feature engineering and model logic from  
`Smart_Credit_Limit_Enhanced_v2.ipynb`.

---

## Directory Structure

```
smart-credit-connected/
│
├── backend/                        ← Flask REST API
│   ├── app.py                      # All routes + prediction logic
│   └── requirements.txt            # flask, flask-cors, numpy
│
├── src/
│   ├── services/
│   │   └── api.js                  # ★ Central API client (all fetch calls)
│   ├── hooks/
│   │   └── useApi.js               # ★ Generic loading/error/data hook
│   ├── components/
│   │   ├── ApiStatus.jsx           # ★ Live backend connection badge
│   │   ├── ApiStatus.module.css
│   │   ├── Sidebar.jsx
│   │   ├── Sidebar.module.css
│   │   ├── Card.jsx
│   │   └── Card.module.css
│   ├── pages/
│   │   ├── Overview.jsx            # Fetches /api/dataset-stats + /api/model-results
│   │   ├── Models.jsx              # Fetches /api/model-results
│   │   ├── Features.jsx            # Fetches /api/feature-importance
│   │   ├── Predictions.jsx         # Fetches /api/sample-predictions
│   │   └── Predictor.jsx           # ★ POST /api/predict (live inference)
│   ├── data/
│   │   └── mockData.js             # Kept as fallback reference (no longer used)
│   └── utils/
│       └── creditUtils.js          # classifyRisk, formatCurrency (shared)
│
├── vite.config.js                  # ★ Proxy: /api → localhost:5000
├── index.html
└── package.json
```

★ = files added or changed for backend integration

---

## API Endpoints

| Method | Path                       | Description                          |
|--------|----------------------------|--------------------------------------|
| GET    | /api/health                | Backend health check                 |
| POST   | /api/predict               | Live credit limit prediction         |
| GET    | /api/model-results         | Leaderboard (notebook §6)            |
| GET    | /api/feature-importance    | RF feature importances (notebook §8) |
| GET    | /api/dataset-stats         | Dataset summary (notebook §1)        |
| GET    | /api/sample-predictions    | Sample predictions (notebook §9)     |

### POST /api/predict — request body

```json
{
  "annual_income_est":        60000,
  "credit_score":             680,
  "card_category":            0,
  "income_category":          1,
  "total_trans_amt":          8000,
  "total_revolving_bal":      1500,
  "customer_age":             40,
  "gender":                   1,
  "education_level":          2,
  "attrition_flag":           0,
  "total_relationship_count": 4,
  "months_on_book":           36
}
```

### Response

```json
{
  "credit_limit": 9240,
  "risk": "Medium Risk",
  "engineered_features": {
    "Income_Card_Interaction": 60000,
    "Annual_Income_Est": 60000,
    "Creditworthiness_Index": 0.754,
    ...
  },
  "model": "Random Forest",
  "r2_score": 0.9423
}
```

---

## Quick Start

### 1 — Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
# → Running on http://localhost:5000
```

### 2 — Frontend

```bash
# In project root
npm install
npm run dev
# → http://localhost:5173
```

The Vite dev server proxies `/api/*` to `localhost:5000` automatically.

### Production build

```bash
npm run build          # outputs to dist/
# Serve dist/ with any static host and point VITE_API_URL to your deployed backend
```

---

## How the Connection Works

```
Browser → Vite dev server → (proxy /api/*) → Flask :5000
                                           ↓
                              engineer_features()
                              predict_credit_limit()   ← notebook logic
                              classify_risk()
```

The `ApiStatus` badge in the sidebar pings `/api/health` every 30 s  
so you can instantly see if the backend is up.
