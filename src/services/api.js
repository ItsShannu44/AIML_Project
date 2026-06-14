// src/services/api.js
// Central API client — all calls go through here.
// Set VITE_API_URL in .env.local to override (default: http://localhost:5000)

// With Vite proxy, relative paths work in dev. For production, set VITE_API_URL.
const BASE = import.meta.env.VITE_API_URL ?? ''

async function get(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`)
  return res.json()
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error ?? `POST ${path} failed: ${res.status}`)
  }
  return res.json()
}

// ── Endpoints ──────────────────────────────────────────────────────────────────

/** Health check — resolves true if the backend is reachable */
export async function checkHealth() {
  try {
    await get('/api/health')
    return true
  } catch {
    return false
  }
}

/**
 * Predict credit limit.
 * @param {Object} inputs - customer feature values
 * @returns {{ credit_limit, risk, engineered_features, model, r2_score }}
 */
export async function predictCreditLimit(inputs) {
  return post('/api/predict', inputs)
}

/** Model comparison leaderboard (Section 6) */
export async function fetchModelResults() {
  return get('/api/model-results')
}

/** Random Forest feature importances (Section 8) */
export async function fetchFeatureImportance() {
  return get('/api/feature-importance')
}

/** Dataset statistics (Section 1) */
export async function fetchDatasetStats() {
  return get('/api/dataset-stats')
}

/** Sample predictions table (Section 9) */
export async function fetchSamplePredictions() {
  return get('/api/sample-predictions')
}
