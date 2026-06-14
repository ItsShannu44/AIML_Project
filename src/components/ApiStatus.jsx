// src/components/ApiStatus.jsx
import React, { useEffect, useState } from 'react'
import { checkHealth } from '../services/api.js'
import styles from './ApiStatus.module.css'

export default function ApiStatus() {
  const [status, setStatus] = useState('checking') // checking | ok | error

  useEffect(() => {
    checkHealth().then(ok => setStatus(ok ? 'ok' : 'error'))
    // Re-check every 30 s
    const id = setInterval(() =>
      checkHealth().then(ok => setStatus(ok ? 'ok' : 'error')), 30_000)
    return () => clearInterval(id)
  }, [])

  const label = status === 'checking' ? 'Connecting…'
              : status === 'ok'       ? 'API Connected'
              :                         'API Offline'

  return (
    <div className={`${styles.badge} ${styles[status]}`}>
      <span className={styles.dot} />
      {label}
    </div>
  )
}
