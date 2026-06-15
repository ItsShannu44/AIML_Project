import React, { useState, useCallback } from 'react'
import Card from '../components/Card.jsx'
import { predictCreditLimit } from '../services/api.js'
import { classifyRisk, formatCurrency, CARD_CATEGORIES, INCOME_CATEGORIES } from '../utils/creditUtils.js'
import styles from './Predictor.module.css'

// ── Presets verified against backend calculation ──────────────────────────────
// HIGH  → annual_income=20000, credit_score=300, Blue, <$40K  → ~$7,929
// MED   → annual_income=80000, credit_score=650, Gold, $80K+  → ~$19,720
// LOW   → annual_income=200000,credit_score=850, Platinum,$120K+ → ~$31,390

const PRESETS = {
  '🔴 High Risk': {
    annual_income_est: 20000, credit_score: 300,
    income_category: 0, card_category: 0,
    total_trans_amt: 500,   total_revolving_bal: 0,
    customer_age: 18,       months_on_book: 13,
    total_relationship_count: 1, attrition_flag: 1,
  },
  '🟡 Medium Risk': {
    annual_income_est: 80000, credit_score: 650,
    income_category: 3, card_category: 2,
    total_trans_amt: 15000, total_revolving_bal: 1200,
    customer_age: 40,       months_on_book: 36,
    total_relationship_count: 3, attrition_flag: 0,
  },
  '🟢 Low Risk': {
    annual_income_est: 200000, credit_score: 850,
    income_category: 4, card_category: 3,
    total_trans_amt: 30000, total_revolving_bal: 2517,
    customer_age: 73,       months_on_book: 56,
    total_relationship_count: 6, attrition_flag: 0,
  },
}

const DEFAULT = PRESETS['🔴 High Risk']

// ── Income options matching backend INCOME_MAP ────────────────────────────────
const INCOME_OPTIONS = [
  { value: 0, label: 'Less than $40K', income_est: 20000,  score_est: 300 },
  { value: 1, label: '$40K – $60K',    income_est: 50000,  score_est: 500 },
  { value: 2, label: '$60K – $80K',    income_est: 70000,  score_est: 600 },
  { value: 3, label: '$80K – $120K',   income_est: 100000, score_est: 700 },
  { value: 4, label: '$120K+',         income_est: 160000, score_est: 780 },
]
const CARD_OPTIONS = [
  { value: 0, label: 'Blue' },
  { value: 1, label: 'Silver' },
  { value: 2, label: 'Gold' },
  { value: 3, label: 'Platinum' },
]

function RangeField({ label, name, min, max, step, value, onChange, format }) {
  return (
    <div className={styles.field}>
      <div className={styles.fieldHeader}>
        <label className={styles.label}>{label}</label>
        <span className={styles.fieldValue}>{format ? format(value) : value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(name, Number(e.target.value))}
        className={styles.slider} />
      <div className={styles.fieldRange}>
        <span>{format ? format(min) : min}</span>
        <span>{format ? format(max) : max}</span>
      </div>
    </div>
  )
}

function ToggleField({ label, name, value, onChange, options }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      <div className={styles.cardBtns}>
        {options.map(o => (
          <button key={o.value}
            className={`${styles.cardBtn} ${value === o.value ? styles.cardBtnActive : ''}`}
            onClick={() => onChange(name, o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Predictor() {
  const [inputs,  setInputs]  = useState(DEFAULT)
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const handleChange = useCallback((name, value) => {
    setInputs(prev => {
      const next = { ...prev, [name]: value }
      // When income_category changes, auto-update annual_income_est & credit_score
      if (name === 'income_category') {
        const opt = INCOME_OPTIONS.find(o => o.value === value)
        if (opt) {
          next.annual_income_est = opt.income_est
          next.credit_score      = opt.score_est
        }
      }
      return next
    })
    setResult(null); setError(null)
  }, [])

  const applyPreset = (preset) => {
    setInputs(PRESETS[preset]); setResult(null); setError(null)
  }

  const handlePredict = async () => {
    setLoading(true); setError(null)
    try {
      const data = await predictCreditLimit(inputs)
      setResult(data)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const risk = result ? classifyRisk(result.credit_limit) : null
  const selectedIncome = INCOME_OPTIONS.find(o => o.value === inputs.income_category)
  const selectedCard   = CARD_OPTIONS.find(o => o.value === inputs.card_category)

  return (
    <div className={styles.page}>
      <div className={`${styles.header} fade-up`}>
        <h1 className={styles.title}>Credit Limit Predictor</h1>
        <p className={styles.subtitle}>
          Live predictions from the Flask API — powered by the notebook's
          Random Forest feature engineering (R² = 0.9423).
        </p>
      </div>

      {/* Quick demo buttons */}
      <div className={styles.presetRow}>
        <span className={styles.presetLabel}>Quick Demo:</span>
        {Object.keys(PRESETS).map(p => (
          <button key={p} className={styles.presetBtn} onClick={() => applyPreset(p)}>{p}</button>
        ))}
      </div>

      <div className={styles.layout}>
        {/* ── Input Panel ── */}
        <Card className={`${styles.inputCard} fade-up fade-up-delay-1`}>
          <div className={styles.inputTitle}>Customer Profile</div>

          {/* 1. Income Category → auto-sets annual_income + credit_score */}
          <ToggleField
            label="Income Category"
            name="income_category"
            value={inputs.income_category}
            onChange={handleChange}
            options={INCOME_OPTIONS}
          />

          {/* 2. Card Category */}
          <ToggleField
            label="Card Category"
            name="card_category"
            value={inputs.card_category}
            onChange={handleChange}
            options={CARD_OPTIONS}
          />

          {/* 3. Total Transaction Amount */}
          <RangeField
            label="Total Transaction Amount"
            name="total_trans_amt"
            min={500} max={30000} step={500}
            value={inputs.total_trans_amt}
            onChange={handleChange}
            format={v => `$${v.toLocaleString()}`}
          />

          {/* 4. Total Revolving Balance */}
          <RangeField
            label="Total Revolving Balance"
            name="total_revolving_bal"
            min={0} max={2517} step={50}
            value={inputs.total_revolving_bal}
            onChange={handleChange}
            format={v => `$${v.toLocaleString()}`}
          />

          <button className={styles.predictBtn} onClick={handlePredict} disabled={loading}>
            {loading ? 'Estimating…' : 'Estimate Credit Limit →'}
          </button>
          {error && <div className={styles.errorBanner}>⚠ {error}</div>}
        </Card>

        {/* ── Result Panel ── */}
        <div className={styles.resultCol}>
          <Card className={`${styles.resultCard} fade-up fade-up-delay-2`}
            style={risk ? { borderColor: `${risk.color}40` } : {}}>

            {result === null ? (
              <div className={styles.resultEmpty}>
                <div className={styles.resultEmptyIcon}>⬡</div>
                <div className={styles.resultEmptyText}>
                  {loading ? 'Calling API…' : 'Set inputs and click Estimate'}
                </div>
              </div>
            ) : (
              <div className={styles.resultFilled}>
                <div className={styles.resultEyebrow}>Recommended Credit Limit</div>
                <div className={styles.resultAmount} style={{ color: risk.color }}>
                  ${result.credit_limit.toLocaleString()}
                </div>
                <div className={styles.resultRisk} style={{
                  color: risk.color,
                  background: `${risk.color}12`,
                  borderColor: `${risk.color}30`,
                }}>
                  {result.risk}
                </div>

                <div className={styles.resultBreakdown}>
                  <div className={styles.breakdownRow}>
                    <span>Income Category</span>
                    <span>{selectedIncome?.label}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Annual Income (Est.)</span>
                    <span>${inputs.annual_income_est?.toLocaleString()}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Credit Score (Est.)</span>
                    <span>{inputs.credit_score}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Card Category</span>
                    <span>{selectedCard?.label}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Transaction Volume</span>
                    <span>${inputs.total_trans_amt?.toLocaleString()}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Revolving Balance</span>
                    <span>${inputs.total_revolving_bal?.toLocaleString()}</span>
                  </div>
                </div>

                {result.engineered_features && (
                  <details className={styles.engDetails}>
                    <summary>▶ Engineered features</summary>
                    <div className={styles.engGrid}>
                      {Object.entries(result.engineered_features).map(([k, v]) => (
                        <div key={k} className={styles.engRow}>
                          <span className={styles.engKey}>{k.replace(/_/g,' ')}</span>
                          <span className={styles.engVal}>
                            {typeof v==='number' && v>100 ? v.toLocaleString() : v}
                          </span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            )}
          </Card>

          {/* Risk Tier Legend */}
          <Card className={`${styles.thresholdInfo} fade-up fade-up-delay-3`}>
            <div className={styles.thresholdInfoTitle}>Risk Tiers</div>
            {[
              { label:'Low Risk',    range:'> $24,351',          color:'#00e676' },
              { label:'Medium Risk', range:'$16,140 – $24,351',  color:'#ffc947' },
              { label:'High Risk',   range:'< $16,140',          color:'#ff5370' },
            ].map(t => (
              <div key={t.label} className={styles.tierRow}>
                <div className={styles.tierDot} style={{ background: t.color }} />
                <span className={styles.tierLabel}>{t.label}</span>
                <span className={styles.tierRange}>{t.range}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  )
}
