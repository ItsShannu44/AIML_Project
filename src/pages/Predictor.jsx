import React, { useState, useCallback } from 'react'
import Card from '../components/Card.jsx'
import { predictCreditLimit } from '../services/api.js'
import { classifyRisk, formatCurrency, CARD_CATEGORIES, INCOME_CATEGORIES } from '../utils/creditUtils.js'
import styles from './Predictor.module.css'

const DEFAULT = {
  annual_income_est:        60000,
  credit_score:             680,
  total_trans_amt:          8000,
  card_category:            0,
  income_category:          1,
  total_revolving_bal:      1500,
  customer_age:             40,
  gender:                   1,
  education_level:          2,
  attrition_flag:           0,
  total_relationship_count: 4,
  months_on_book:           36,
}

const EDUCATION_LABELS = [
  'Uneducated','High School','College','Graduate','Post-Graduate','Doctorate'
]

function RangeField({ label, name, min, max, step, value, onChange, format }) {
  return (
    <div className={styles.field}>
      <div className={styles.fieldHeader}>
        <label className={styles.label}>{label}</label>
        <span className={styles.fieldValue}>{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(name, Number(e.target.value))}
        className={styles.slider}
      />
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
          <button
            key={o.value}
            className={`${styles.cardBtn} ${value === o.value ? styles.cardBtnActive : ''}`}
            onClick={() => onChange(name, o.value)}
          >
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
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleChange = useCallback((name, value) => {
    setInputs(prev => ({ ...prev, [name]: value }))
    setResult(null)
    setError(null)
  }, [])

  const handlePredict = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await predictCreditLimit(inputs)
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const risk = result ? classifyRisk(result.credit_limit) : null

  return (
    <div className={styles.page}>
      <div className={`${styles.header} fade-up`}>
        <h1 className={styles.title}>Credit Limit Predictor</h1>
        <p className={styles.subtitle}>
          Live predictions from the Flask API — powered by the notebook's
          Random Forest feature engineering (R² = 0.9423).
        </p>
      </div>

      <div className={styles.layout}>
        <Card className={`${styles.inputCard} fade-up fade-up-delay-1`}>
          <div className={styles.inputTitle}>Customer Profile</div>

          <RangeField
            label="Annual Income"
            name="annual_income_est"
            min={20000} max={200000} step={1000}
            value={inputs.annual_income_est}
            onChange={handleChange}
            format={formatCurrency}
          />
          <RangeField
            label="Credit Score"
            name="credit_score"
            min={300} max={850} step={5}
            value={inputs.credit_score}
            onChange={handleChange}
          />
          <RangeField
            label="Total Transaction Amount"
            name="total_trans_amt"
            min={500} max={30000} step={500}
            value={inputs.total_trans_amt}
            onChange={handleChange}
            format={formatCurrency}
          />

          <ToggleField
            label="Card Category"
            name="card_category"
            value={inputs.card_category}
            onChange={handleChange}
            options={CARD_CATEGORIES}
          />
          <ToggleField
            label="Income Category"
            name="income_category"
            value={inputs.income_category}
            onChange={handleChange}
            options={INCOME_CATEGORIES}
          />

          {/* Advanced inputs toggle */}
          <button
            className={styles.advancedToggle}
            onClick={() => setShowAdvanced(p => !p)}
          >
            {showAdvanced ? '▲ Hide' : '▼ Show'} advanced inputs
          </button>

          {showAdvanced && (
            <div className={styles.advancedSection}>
              <RangeField
                label="Customer Age"
                name="customer_age"
                min={18} max={73} step={1}
                value={inputs.customer_age}
                onChange={handleChange}
              />
              <RangeField
                label="Months on Book"
                name="months_on_book"
                min={13} max={56} step={1}
                value={inputs.months_on_book}
                onChange={handleChange}
              />
              <RangeField
                label="Total Revolving Balance"
                name="total_revolving_bal"
                min={0} max={2517} step={50}
                value={inputs.total_revolving_bal}
                onChange={handleChange}
                format={formatCurrency}
              />
              <RangeField
                label="Total Relationship Count"
                name="total_relationship_count"
                min={1} max={6} step={1}
                value={inputs.total_relationship_count}
                onChange={handleChange}
              />
              <ToggleField
                label="Gender"
                name="gender"
                value={inputs.gender}
                onChange={handleChange}
                options={[{ value: 1, label: 'Male' }, { value: 0, label: 'Female' }]}
              />
              <ToggleField
                label="Attrition Flag"
                name="attrition_flag"
                value={inputs.attrition_flag}
                onChange={handleChange}
                options={[{ value: 0, label: 'Existing' }, { value: 1, label: 'Attrited' }]}
              />
              <ToggleField
                label="Education Level"
                name="education_level"
                value={inputs.education_level}
                onChange={handleChange}
                options={EDUCATION_LABELS.map((l, i) => ({ value: i, label: l }))}
              />
            </div>
          )}

          <button
            className={styles.predictBtn}
            onClick={handlePredict}
            disabled={loading}
          >
            {loading ? 'Estimating…' : 'Estimate Credit Limit →'}
          </button>

          {error && (
            <div className={styles.errorBanner}>
              ⚠ {error}
            </div>
          )}
        </Card>

        <div className={styles.resultCol}>
          <Card
            className={`${styles.resultCard} fade-up fade-up-delay-2`}
            style={risk ? { borderColor: `${risk.color}40` } : {}}
          >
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
                  {formatCurrency(result.credit_limit)}
                </div>
                <div
                  className={styles.resultRisk}
                  style={{
                    color: risk.color,
                    background: `${risk.color}12`,
                    borderColor: `${risk.color}30`,
                  }}
                >
                  {result.risk}
                </div>

                <div className={styles.resultBreakdown}>
                  <div className={styles.breakdownRow}>
                    <span>Annual Income</span>
                    <span>{formatCurrency(inputs.annual_income_est)}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Credit Score</span>
                    <span>{inputs.credit_score}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Transaction Volume</span>
                    <span>{formatCurrency(inputs.total_trans_amt)}</span>
                  </div>
                  <div className={styles.breakdownRow}>
                    <span>Card Category</span>
                    <span>{CARD_CATEGORIES[inputs.card_category]?.label}</span>
                  </div>
                </div>

                {/* Engineered features from API */}
                {result.engineered_features && (
                  <details className={styles.engDetails}>
                    <summary>Engineered features</summary>
                    <div className={styles.engGrid}>
                      {Object.entries(result.engineered_features).map(([k, v]) => (
                        <div key={k} className={styles.engRow}>
                          <span className={styles.engKey}>{k.replace(/_/g, ' ')}</span>
                          <span className={styles.engVal}>{typeof v === 'number' && v > 100 ? v.toLocaleString() : v}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            )}
          </Card>

          <Card className={`${styles.thresholdInfo} fade-up fade-up-delay-3`}>
            <div className={styles.thresholdInfoTitle}>Risk Tiers</div>
            {[
              { label: 'Low Risk',    range: '> $11,068',        color: '#00e676' },
              { label: 'Medium Risk', range: '$2,555 – $11,068', color: '#ffc947' },
              { label: 'High Risk',   range: '< $2,555',         color: '#ff5370' },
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
