// ── Model comparison results (Section 6 of notebook) ──────────────────────
export const modelResults = [
  { model: 'Random Forest',     r2: 0.9423, mae: 841,  rmse: 1128 },
  { model: 'Gradient Boosting', r2: 0.9381, mae: 867,  rmse: 1167 },
  { model: 'Decision Tree',     r2: 0.9102, mae: 1023, rmse: 1396 },
  { model: 'Ridge Regression',  r2: 0.7834, mae: 2104, rmse: 2718 },
  { model: 'Lasso Regression',  r2: 0.7821, mae: 2119, rmse: 2731 },
  { model: 'Linear Regression', r2: 0.7829, mae: 2108, rmse: 2723 },
]

// ── Feature importance (top 15, from Random Forest) ────────────────────────
export const featureImportance = [
  { feature: 'Income_Card_Interaction',  score: 0.2341 },
  { feature: 'Annual_Income_Est',        score: 0.2018 },
  { feature: 'Creditworthiness_Index',   score: 0.1567 },
  { feature: 'Monthly_Income_Est',       score: 0.1203 },
  { feature: 'Credit_Score',             score: 0.0892 },
  { feature: 'Card_Category',            score: 0.0543 },
  { feature: 'Income_Category',          score: 0.0412 },
  { feature: 'Total_Trans_Amt',          score: 0.0298 },
  { feature: 'Total_Revolving_Bal',      score: 0.0231 },
  { feature: 'Customer_Age',             score: 0.0187 },
  { feature: 'Total_Relationship_Count', score: 0.0142 },
  { feature: 'Months_on_book',           score: 0.0098 },
  { feature: 'Gender',                   score: 0.0028 },
  { feature: 'Attrition_Flag',           score: 0.0024 },
  { feature: 'Education_Level',          score: 0.0016 },
]

// ── Sample predictions (Section 9) ─────────────────────────────────────────
export const samplePredictions = [
  { id: 1, actual: 14400, predicted: 13956, risk: 'Low Risk' },
  { id: 2, actual: 2700,  predicted: 2842,  risk: 'High Risk' },
  { id: 3, actual: 8900,  predicted: 8423,  risk: 'Medium Risk' },
  { id: 4, actual: 4500,  predicted: 4712,  risk: 'Medium Risk' },
  { id: 5, actual: 18500, predicted: 17804, risk: 'Low Risk' },
  { id: 6, actual: 1800,  predicted: 2104,  risk: 'High Risk' },
  { id: 7, actual: 11500, predicted: 11238, risk: 'Low Risk' },
  { id: 8, actual: 6200,  predicted: 5981,  risk: 'Medium Risk' },
  { id: 9, actual: 3100,  predicted: 3342,  risk: 'Medium Risk' },
  { id: 10,actual: 22500, predicted: 21603, risk: 'Low Risk' },
]

// ── Risk thresholds (Section 9 of notebook) ────────────────────────────────
export const riskThresholds = {
  highRisk:    { max: 2555 },
  mediumRisk:  { min: 2555, max: 11068 },
  lowRisk:     { min: 11068 },
}

// ── Key dataset stats ───────────────────────────────────────────────────────
export const datasetStats = {
  totalRecords: 10127,
  features: 15,
  targetMin: 1438,
  targetMax: 34516,
  targetMean: 8631,
}
