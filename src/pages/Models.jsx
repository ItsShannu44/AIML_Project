import React, { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
  ResponsiveContainer, Cell
} from 'recharts'
import Card from '../components/Card.jsx'
import { useApi } from '../hooks/useApi.js'
import { fetchModelResults } from '../services/api.js'
import { formatCurrency } from '../utils/creditUtils.js'
import styles from './Models.module.css'

const METRICS = [
  { key: 'r2',   label: 'R² Score', format: v => v.toFixed(4), higher: true,  color: '#00e5ff' },
  { key: 'mae',  label: 'MAE ($)',  format: formatCurrency,     higher: false, color: '#ffc947' },
  { key: 'rmse', label: 'RMSE ($)', format: formatCurrency,     higher: false, color: '#b388ff' },
]

function CustomTooltip({ active, payload, label, metricKey }) {
  if (!active || !payload?.length) return null
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{label}</div>
      <div className={styles.tooltipValue}>
        {metricKey === 'r2'
          ? payload[0].value.toFixed(4)
          : formatCurrency(payload[0].value)}
      </div>
    </div>
  )
}

export default function Models() {
  const [activeMetric, setActiveMetric] = useState('r2')
  const { data: modelResults, loading, error } = useApi(fetchModelResults, [], [])
  const m = METRICS.find(x => x.key === activeMetric)

  const sorted = [...(modelResults ?? [])].sort((a, b) =>
    m.higher ? b[activeMetric] - a[activeMetric] : a[activeMetric] - b[activeMetric]
  )

  return (
    <div className={styles.page}>
      <div className={`${styles.header} fade-up`}>
        <h1 className={styles.title}>Model Comparison</h1>
        <p className={styles.subtitle}>
          Six regression models trained on the same feature set.
          Random Forest achieves the highest R² and lowest error.
        </p>
      </div>

      <div className={`${styles.metricTabs} fade-up fade-up-delay-1`}>
        {METRICS.map(mt => (
          <button
            key={mt.key}
            className={`${styles.tab} ${activeMetric === mt.key ? styles.tabActive : ''}`}
            style={activeMetric === mt.key ? { '--tab-color': mt.color } : {}}
            onClick={() => setActiveMetric(mt.key)}
          >
            {mt.label}
          </button>
        ))}
      </div>

      {loading && <div style={{color:'var(--text-muted)',fontFamily:'var(--font-mono)',fontSize:13,padding:'24px 0'}}>Loading model results…</div>}
      {error && <div style={{color:'#ff5370',fontFamily:'var(--font-mono)',fontSize:12,padding:'12px 0'}}>⚠ {error}</div>}
            <Card className={`${styles.chartCard} fade-up fade-up-delay-2`}>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={sorted} layout="vertical" margin={{ left: 20, right: 30, top: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
            <XAxis
              type="number"
              domain={activeMetric === 'r2' ? [0, 1] : ['auto', 'auto']}
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="model"
              width={130}
              tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<CustomTooltip metricKey={activeMetric} />}
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            />
            {activeMetric === 'r2' && (
              <ReferenceLine
                x={0.85}
                stroke="var(--accent-rose)"
                strokeDasharray="4 4"
                strokeWidth={2}
                label={{ value: '0.85 target', fill: 'var(--accent-rose)', fontSize: 11, position: 'top' }}
              />
            )}
            <Bar dataKey={activeMetric} radius={[0, 4, 4, 0]}>
              {sorted.map((entry, i) => (
                <Cell
                  key={entry.model}
                  fill={i === 0 ? m.color : 'var(--bg-surface)'}
                  stroke={i === 0 ? m.color : 'var(--border-light)'}
                  strokeWidth={1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className={`${styles.table} fade-up fade-up-delay-3`}>
        <div className={styles.tableHead}>
          <span>Model</span>
          <span>R² Score</span>
          <span>MAE</span>
          <span>RMSE</span>
          <span>Status</span>
        </div>
        {modelResults.map((row, i) => (
          <div key={row.model} className={`${styles.tableRow} ${i === 0 ? styles.tableRowBest : ''}`}>
            <span className={styles.modelName}>{row.model}</span>
            <span className={styles.mono} style={{ color: row.r2 >= 0.85 ? '#00e676' : 'var(--text-secondary)' }}>
              {row.r2.toFixed(4)}
            </span>
            <span className={styles.mono}>{formatCurrency(row.mae)}</span>
            <span className={styles.mono}>{formatCurrency(row.rmse)}</span>
            <span>
              {row.r2 >= 0.85
                ? <span className={styles.badge} style={{ background: 'rgba(0,230,118,0.1)', color: '#00e676', border: '1px solid rgba(0,230,118,0.3)' }}>✓ Target Met</span>
                : <span className={styles.badge} style={{ background: 'rgba(255,83,112,0.1)', color: '#ff5370', border: '1px solid rgba(255,83,112,0.3)' }}>Below Target</span>
              }
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
