// Risk classification (mirrors Section 9 of notebook)
export function classifyRisk(creditLimit) {
  if (creditLimit < 2555)   return { label: 'High Risk',   color: '#ff5370', tier: 'high' }
  if (creditLimit <= 11068) return { label: 'Medium Risk', color: '#ffc947', tier: 'medium' }
  return                            { label: 'Low Risk',   color: '#00e676', tier: 'low' }
}

// Format currency
export function formatCurrency(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  }).format(n)
}

// Compute error metrics
export function computeMetrics(actual, predicted) {
  const err = actual - predicted
  const pct = Math.abs(err / actual) * 100
  return {
    error: err,
    errorPct: pct,
    withinTarget: pct <= 15,
  }
}

// Estimate credit limit (simplified model for the Predictor UI)
// Uses the feature encoding from Section 2 of the notebook
export function estimateCreditLimit({ income, cardCategory, creditScore, totalTransAmt }) {
  const cardMultiplier = [0.7, 0.85, 1.1, 1.35][cardCategory] ?? 1
  const base = (income * 0.32 + totalTransAmt * 0.12 + creditScore * 28) * cardMultiplier
  return Math.round(Math.max(1438, Math.min(34516, base)))
}

// Card category names matching notebook encoding
export const CARD_CATEGORIES = [
  { value: 0, label: 'Blue' },
  { value: 1, label: 'Silver' },
  { value: 2, label: 'Gold' },
  { value: 3, label: 'Platinum' },
]

export const INCOME_CATEGORIES = [
  { value: 0, label: 'Less than $40K' },
  { value: 1, label: '$40K – $60K' },
  { value: 2, label: '$60K – $80K' },
  { value: 3, label: '$80K – $120K' },
  { value: 4, label: '$120K+' },
]
