import React from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'
import Card from '../components/Card.jsx'
import { useApi } from '../hooks/useApi.js'
import { fetchFeatureImportance } from '../services/api.js'
import styles from './Features.module.css'


const CATEGORY_COLORS = {
  Income_Card_Interaction:  '#00e5ff',
  Annual_Income_Est:        '#00e5ff',
  Creditworthiness_Index:   '#00e5ff',
  Monthly_Income_Est:       '#00e5ff',
  Credit_Score:             '#00e5ff',
  Card_Category:            '#b388ff',
  Income_Category:          '#b388ff',  
  Total_Trans_Amt:          '#ffc947',
  Total_Revolving_Bal:      '#ffc947',
  Customer_Age:             'var(--border-light)',
  Total_Relationship_Count: 'var(--border-light)',
  Months_on_book:           'var(--border-light)',
  Gender:                   'var(--border-light)',
  Attrition_Flag:           'var(--border-light)',
  Education_Level:          'var(--border-light)',
}

const LEGEND = [
  { color: '#00e5ff', label: 'Engineered / income features' },
  { color: '#b388ff', label: 'Card category / income band' },
  { color: '#ffc947', label: 'Transaction features' },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{label}</div>
      <div className={styles.tooltipValue}>{(payload[0].value * 100).toFixed(2)}%</div>
    </div>
  )
}

export default function Features() {
  const { data: featureImportance, loading, error } = useApi(fetchFeatureImportance, [], [])

  const sorted = [...featureImportance].sort((a, b) => b.score - a.score)

  return (
    <div className={styles.page}>
      <div className={`${styles.header} fade-up`}>
        <h1 className={styles.title}>Feature Importance</h1>
        <p className={styles.subtitle}>
          Gini importance from the best-performing Random Forest model.
          Engineered features — income estimates and creditworthiness index — dominate.
        </p>
      </div>

      <div className={`${styles.legend} fade-up fade-up-delay-1`}>
        {LEGEND.map(l => (
          <div key={l.label} className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: l.color }} />
            <span>{l.label}</span>
          </div>
        ))}
      </div>

      <Card className={`${styles.chartCard} fade-up fade-up-delay-2`}>
        <ResponsiveContainer width="100%" height={420}>
          <BarChart
            data={sorted}
            layout="vertical"
            margin={{ left: 4, right: 40, top: 8, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={v => `${(v * 100).toFixed(0)}%`}
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="feature"
              width={190}
              tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {sorted.map(entry => (
                <Cell key={entry.feature} fill={CATEGORY_COLORS[entry.feature] || 'var(--border-light)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className={`${styles.insightGrid} fade-up fade-up-delay-3`}>
        <Card className={styles.insightCard}>
          <div className={styles.insightNum} style={{ color: '#00e5ff' }}>77.2%</div>
          <div className={styles.insightLabel}>of total importance from top 5 features</div>
        </Card>
        <Card className={styles.insightCard}>
          <div className={styles.insightNum} style={{ color: '#b388ff' }}>5</div>
          <div className={styles.insightLabel}>engineered features in top 5</div>
        </Card>
        <Card className={styles.insightCard}>
          <div className={styles.insightNum} style={{ color: '#ffc947' }}>0.44%</div>
          <div className={styles.insightLabel}>bottom 3 features combined</div>
        </Card>
      </div>
    </div>
  )
}
