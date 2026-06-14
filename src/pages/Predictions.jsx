import React from 'react'
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer
} from 'recharts'
import Card from '../components/Card.jsx'
import { useApi } from '../hooks/useApi.js'
import { fetchSamplePredictions } from '../services/api.js'
import { formatCurrency, computeMetrics, classifyRisk } from '../utils/creditUtils.js'
import styles from './Predictions.module.css'

const RISK_COLORS = { 'Low Risk': '#00e676', 'Medium Risk': '#ffc947', 'High Risk': '#ff5370' }

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const { errorPct } = computeMetrics(d.actual, d.predicted)
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipRow}><span>Actual</span><span>{formatCurrency(d.actual)}</span></div>
      <div className={styles.tooltipRow}><span>Predicted</span><span>{formatCurrency(d.predicted)}</span></div>
      <div className={styles.tooltipRow}><span>Error</span><span>{errorPct.toFixed(1)}%</span></div>
    </div>
  )
}

export default function Predictions() {
  const { data: samplePredictions, loading } = useApi(fetchSamplePredictions, [], [])

  const scatterData = samplePredictions.map(p => ({ ...p, x: p.actual, y: p.predicted }))
  const maxVal = Math.max(...samplePredictions.map(p => Math.max(p.actual, p.predicted))) + 1000

  return (
    <div className={styles.page}>
      <div className={`${styles.header} fade-up`}>
        <h1 className={styles.title}>Sample Predictions</h1>
        <p className={styles.subtitle}>
          10 held-out test set predictions from the best Random Forest model,
          with risk classification from the notebook's thresholds.
        </p>
      </div>

      <Card className={`${styles.chartCard} fade-up fade-up-delay-1`}>
        <div className={styles.chartTitle}>Actual vs Predicted Credit Limit</div>
        <ResponsiveContainer width="100%" height={280}>
          <ScatterChart margin={{ top: 16, right: 20, bottom: 8, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="x" type="number" name="Actual"
              domain={[0, maxVal]}
              tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false} tickLine={false}
              label={{ value: 'Actual ($)', position: 'insideBottom', offset: -4, fill: 'var(--text-muted)', fontSize: 11 }}
            />
            <YAxis
              dataKey="y" type="number" name="Predicted"
              domain={[0, maxVal]}
              tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false} tickLine={false}
              label={{ value: 'Predicted ($)', angle: -90, position: 'insideLeft', fill: 'var(--text-muted)', fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              segment={[{ x: 0, y: 0 }, { x: maxVal, y: maxVal }]}
              stroke="var(--accent-rose)"
              strokeDasharray="5 5"
              strokeWidth={1.5}
            />
            <Scatter
              data={scatterData}
              fill="var(--accent-cyan)"
              fillOpacity={0.8}
              r={6}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </Card>

      <div className={`${styles.table} fade-up fade-up-delay-2`}>
        <div className={styles.tableHead}>
          <span>#</span>
          <span>Actual</span>
          <span>Predicted</span>
          <span>Error ($)</span>
          <span>Error %</span>
          <span>Risk Tier</span>
          <span>Accuracy</span>
        </div>
        {samplePredictions.map(row => {
          const { error, errorPct, withinTarget } = computeMetrics(row.actual, row.predicted)
          const risk = classifyRisk(row.predicted)
          return (
            <div key={row.id} className={styles.tableRow}>
              <span className={styles.mono} style={{ color: 'var(--text-muted)' }}>{row.id}</span>
              <span className={styles.mono}>{formatCurrency(row.actual)}</span>
              <span className={styles.mono}>{formatCurrency(row.predicted)}</span>
              <span className={`${styles.mono} ${error < 0 ? styles.neg : styles.pos}`}>
                {error < 0 ? '−' : '+'}{formatCurrency(Math.abs(error))}
              </span>
              <span className={styles.mono}>{errorPct.toFixed(1)}%</span>
              <span>
                <span className={styles.riskBadge} style={{ color: risk.color, borderColor: `${risk.color}40`, background: `${risk.color}12` }}>
                  {risk.label}
                </span>
              </span>
              <span>
                {withinTarget
                  ? <span className={styles.ok}>✓ OK</span>
                  : <span className={styles.warn}>⚠ Off</span>}
              </span>
            </div>
          )
        })}
      </div>

      <div className={`${styles.thresholds} fade-up fade-up-delay-3`}>
        <div className={styles.thresholdTitle}>Risk Classification Thresholds</div>
        <div className={styles.thresholdRow}>
          <span className={styles.riskBadge} style={{ color: '#ff5370', borderColor: '#ff537040', background: '#ff537012' }}>High Risk</span>
          <span className={styles.mono}>Credit Limit &lt; $2,555</span>
        </div>
        <div className={styles.thresholdRow}>
          <span className={styles.riskBadge} style={{ color: '#ffc947', borderColor: '#ffc94740', background: '#ffc94712' }}>Medium Risk</span>
          <span className={styles.mono}>$2,555 – $11,068</span>
        </div>
        <div className={styles.thresholdRow}>
          <span className={styles.riskBadge} style={{ color: '#00e676', borderColor: '#00e67640', background: '#00e67612' }}>Low Risk</span>
          <span className={styles.mono}>Credit Limit &gt; $11,068</span>
        </div>
      </div>
    </div>
  )
}
