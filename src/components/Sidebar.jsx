import React from 'react'
import { BarChart2, Cpu, Table2, Sliders, Home } from 'lucide-react'
import ApiStatus from './ApiStatus.jsx'
import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  { id: 'overview',   label: 'Overview',          icon: Home },
  { id: 'models',     label: 'Model Comparison',  icon: BarChart2 },
  { id: 'features',   label: 'Feature Importance',icon: Cpu },
  { id: 'predictions',label: 'Predictions',       icon: Table2 },
  { id: 'predictor',  label: 'Predictor',         icon: Sliders },
]

export default function Sidebar({ active, onNavigate }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>⬡</span>
        <div>
          <div className={styles.brandName}>Smart_Credit<br/>Limit_Recommender</div>
          <div className={styles.brandSub}>v2</div>
        </div>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`${styles.navItem} ${active === id ? styles.navItemActive : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon size={16} strokeWidth={2} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className={styles.footer}>
        <ApiStatus />
        <div className={styles.footerStat}>RF · R² = 0.9423</div>
      </div>
    </aside>
  )
}
