import { useState, useEffect } from 'react'
import api from '../api'

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, cancelled: 0 })

  useEffect(() => {
    api.get('/appointments').then(res => {
      const data = res.data
      setStats({
        total:     data.length,
        pending:   data.filter(a => a.status === 'pending').length,
        completed: data.filter(a => a.status === 'completed').length,
        cancelled: data.filter(a => a.status === 'cancelled').length,
      })
    })
  }, [])

  const cards = [
    { label: 'Всего записей',  value: stats.total,     color: '#2563eb' },
    { label: 'Ожидают',        value: stats.pending,   color: '#d97706' },
    { label: 'Завершено',      value: stats.completed, color: '#059669' },
    { label: 'Отменено',       value: stats.cancelled, color: '#dc2626' },
  ]

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Панель управления</h1>
      <div style={styles.cards}>
        {cards.map(c => (
          <div key={c.label} style={styles.card}>
            <div style={{ ...styles.value, color: c.color }}>{c.value}</div>
            <div style={styles.label}>{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  container: { padding: '40px' },
  title: { fontSize: '28px', fontWeight: '600', color: '#1e3a5f', marginBottom: '32px' },
  cards: { display: 'flex', gap: '24px', flexWrap: 'wrap' },
  card: {
    background: '#fff', borderRadius: '12px', padding: '32px 40px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)', minWidth: '180px', textAlign: 'center'
  },
  value: { fontSize: '48px', fontWeight: '700', marginBottom: '8px' },
  label: { fontSize: '16px', color: '#6b7280' }
}