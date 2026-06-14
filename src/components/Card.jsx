import React from 'react'
import styles from './Card.module.css'

export default function Card({ children, className = '', glow = null, ...props }) {
  return (
    <div
      className={`${styles.card} ${className}`}
      style={glow ? { '--glow-color': glow } : {}}
      {...props}
    >
      {children}
    </div>
  )
}
