import { useState, useEffect } from 'react'
import api from '../api'

const STATUS_LABELS = {
  pending:   { text: 'Ожидает',   color: '#d97706', bg: '#fef3c7' },
  confirmed: { text: 'Подтверждён', color: '#2563eb', bg: '#dbeafe' },
  completed: { text: 'Завершён',  color: '#059669', bg: '#d1fae5' },
  cancelled: { text: 'Отменён',   color: '#dc2626', bg: '#fee2e2' },
}

export default function Appointments() {
  const [appointments, setAppointments] = useState([])

  useEffect(() => {
    api.get('/appointments').then(res => setAppointments(res.data))
  }, [])

  const changeStatus = async (id, status) => {
    await api.patch(`/appointments/${id}`, { status })
    setAppointments(prev =>
      prev.map(a => a.id === id ? { ...a, status } : a)
    )
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Все записи</h1>
      {appointments.length === 0 ? (
        <p style={{ color: '#6b7280' }}>Записей пока нет</p>
      ) : (
        <div style={styles.table}>
          <div style={styles.header}>
            <span>Пациент</span>
            <span>Врач</span>
            <span>Дата и время</span>
            <span>Статус</span>
            <span>Действие</span>
          </div>
          {appointments.map(a => {
            const s = STATUS_LABELS[a.status] || STATUS_LABELS.pending
            return (
              <div key={a.id} style={styles.row}>
                <div>
                  <div style={styles.name}>{a.patient_name}</div>
                  <div style={styles.phone}>{a.patient_phone}</div>
                </div>
                <div style={styles.doctor}>{a.doctor_name}</div>
                <div style={styles.date}>
                  {new Date(a.starts_at).toLocaleString('ru-RU', {
                    day: '2-digit', month: '2-digit', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </div>
                <div>
                  <span style={{ ...styles.badge, color: s.color, background: s.bg }}>
                    {s.text}
                  </span>
                </div>
                <div style={styles.actions}>
                  <select
                    style={styles.select}
                    value={a.status}
                    onChange={e => changeStatus(a.id, e.target.value)}
                  >
                    <option value="pending">Ожидает</option>
                    <option value="confirmed">Подтвердить</option>
                    <option value="completed">Завершить</option>
                    <option value="cancelled">Отменить</option>
                  </select>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { padding: '40px' },
  title: { fontSize: '28px', fontWeight: '600', color: '#1e3a5f', marginBottom: '32px' },
  table: { background: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden' },
  header: {
    display: 'grid', gridTemplateColumns: '2fr 2fr 2fr 1fr 2fr',
    padding: '16px 24px', background: '#f8fafc',
    fontWeight: '600', color: '#374151', fontSize: '14px',
    borderBottom: '1px solid #e5e7eb'
  },
  row: {
    display: 'grid', gridTemplateColumns: '2fr 2fr 2fr 1fr 2fr',
    padding: '16px 24px', borderBottom: '1px solid #f3f4f6',
    alignItems: 'center'
  },
  name: { fontWeight: '500', color: '#1f2937' },
  phone: { fontSize: '13px', color: '#6b7280', marginTop: '2px' },
  doctor: { color: '#374151' },
  date: { color: '#374151', fontSize: '14px' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '13px', fontWeight: '500' },
  actions: {},
  select: { padding: '6px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', cursor: 'pointer' }
}