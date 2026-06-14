import React, { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Overview from './pages/Overview.jsx'
import Models from './pages/Models.jsx'
import Features from './pages/Features.jsx'
import Predictions from './pages/Predictions.jsx'
import Predictor from './pages/Predictor.jsx'
import styles from './App.module.css'

const PAGES = {
  overview:    Overview,
  models:      Models,
  features:    Features,
  predictions: Predictions,
  predictor:   Predictor,
} 

export default function App() {
  const [activePage, setActivePage] = useState('overview')
  const Page = PAGES[activePage] ?? Overview

  return (
    <div className={styles.app}>
      <Sidebar active={activePage} onNavigate={setActivePage} />
      <main className={styles.main}>
        <Page key={activePage} />
      </main>
    </div>
  )
}
