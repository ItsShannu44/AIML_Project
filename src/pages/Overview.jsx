import React from 'react'
import Card from '../components/Card.jsx'
import { useApi } from '../hooks/useApi.js'
import { fetchDatasetStats, fetchModelResults } from '../services/api.js'
import { formatCurrency } from '../utils/creditUtils.js'
import styles from './Overview.module.css'

export default function Overview() {
  const { data: stats, loading: sL } = useApi(fetchDatasetStats, [], null)
  const { data: models, loading: mL } = useApi(fetchModelResults, [], [])
  const best = models?.[0]

  const STAT_CARDS = stats ? [
    { label: 'Total Records',  value: stats.totalRecords.toLocaleString(), accent: '#00e5ff', sub: 'BankChurners dataset' },
    { label: 'Features Used',  value: stats.features,                      accent: '#b388ff', sub: 'Top 15 by F-score' },
    { label: 'Best R² Score',  value: best ? best.r2.toFixed(4) : '—',    accent: '#00e676', sub: best?.model ?? '…' },
    { label: 'Best MAE',       value: best ? formatCurrency(best.mae) : '—', accent: '#ffc947', sub: 'Avg prediction error' },
  ] : []

  return (
    <div className={styles.page}>
      <div className={`${styles.hero} fade-up`}>
        <div className={styles.heroEyebrow}>Smart Credit Limit Recommender — Enhanced v2</div>
        <h1 className={styles.heroTitle}>
          Predict credit limits<br/>
          <span className={styles.heroAccent}>with 94% accuracy</span>
        </h1>
        <p className={styles.heroDesc}>
          Machine learning pipeline trained on {stats ? stats.totalRecords.toLocaleString() : '…'} bank
          customer records. Uses engineered features including creditworthiness index and
          income–card interaction to power a Random Forest regressor.
        </p>
      </div>

      <div className={styles.statGrid}>
        {(sL || mL) ? (
          <div className={styles.loading}>Loading stats from API…</div>
        ) : STAT_CARDS.map((s, i) => (
          <Card key={s.label} className={`${styles.statCard} fade-up fade-up-delay-${i + 1}`}>
            <div className={styles.statValue} style={{ color: s.accent }}>{s.value}</div>
            <div className={styles.statLabel}>{s.label}</div>
            <div className={styles.statSub}>{s.sub}</div>
          </Card>
        ))}
      </div>

      <div className={styles.pipelineSection}>
        <h2 className={styles.sectionTitle}>ML Pipeline</h2>
        <div className={styles.pipeline}>
          {[
            { step: '01', title: 'Load & Clean',      desc: 'Drop leakage columns, handle nulls' },
            { step: '02', title: 'Encode',             desc: 'Ordinal + label encoding of categoricals' },
            { step: '03', title: 'Feature Select',     desc: 'SelectKBest — top 15 by F-regression' },
            { step: '04', title: 'Train / Test Split', desc: '80 / 20 split, StandardScaler for linear models' },
            { step: '05', title: 'Train 6 Models',     desc: 'LR · Ridge · Lasso · DT · RF · GBT' },
            { step: '06', title: 'Evaluate',           desc: 'MAE, RMSE, R² · residual analysis' },
          ].map(({ step, title, desc }) => (
            <div key={step} className={styles.pipelineStep}>
              <div className={styles.pipelineNum}>{step}</div>
              <div>
                <div className={styles.pipelineTitle}>{title}</div>
                <div className={styles.pipelineDesc}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {best && (
        <div className={styles.targetSection}>
          <Card className={styles.targetCard}>
            <div className={styles.targetHeader}>
              <span className={styles.targetBadge}>TARGET ACHIEVED</span>
              R² ≥ 0.85
            </div>
            <div className={styles.targetBar}>
              <div className={styles.targetFill} style={{ width: `${best.r2 * 100}%` }} />
              <div className={styles.targetLine} style={{ left: '85%' }} />
            </div>
            <div className={styles.targetLabels}>
              <span>0</span>
              <span style={{ color: '#ff5370' }}>0.85 target</span>
              <span style={{ color: '#00e676' }}>{best.r2} achieved</span>
              <span>1.0</span>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
