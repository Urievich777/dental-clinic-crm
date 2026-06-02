import { useState, useEffect } from 'react'
import api from './api'

const STATUS = {
  pending:   { text: 'Ожидает',     color: '#EF9F27', bg: 'rgba(239,159,39,0.13)' },
  confirmed: { text: 'Подтверждён', color: '#378ADD', bg: 'rgba(55,138,221,0.13)' },
  completed: { text: 'Завершён',    color: '#1D9E75', bg: 'rgba(29,158,117,0.13)' },
  cancelled: { text: 'Отменён',     color: '#D85A30', bg: 'rgba(216,90,48,0.13)' },
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/appointments')
      .then(r => { setAppointments(r.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const changeStatus = async (id, status) => {
    await api.patch(`/appointments/${id}`, { status })
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a))
  }

  const stats = {
    total:     appointments.length,
    pending:   appointments.filter(a => a.status === 'pending').length,
    completed: appointments.filter(a => a.status === 'completed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
  }

  return (
    <div style={s.app}>
      <div style={s.sidebar}>
        <div style={s.sidebarLogo}>
          <div style={s.logoIcon}>🦷</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              Denta<span style={{ color: '#1D9E75' }}>Lux</span>
            </div>
            <div style={{ fontSize: 10, color: '#4e5670', marginTop: 1 }}>CRM система</div>
          </div>
        </div>

        <div style={s.navSection}>Главное меню</div>

        {[
          { id: 'dashboard',    icon: '📊', label: 'Дашборд' },
          { id: 'appointments', icon: '📅', label: 'Записи', badge: stats.pending || null },
        ].map(item => (
          <div key={item.id} onClick={() => setPage(item.id)}
            style={{ ...s.navItem, ...(page === item.id ? s.navItemActive : {}) }}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
            {item.badge ? <span style={s.navBadge}>{item.badge}</span> : null}
          </div>
        ))}

        <div style={s.sidebarFooter}>
          <div style={s.adminRow}>
            <div style={s.adminAv}>А</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 500 }}>Администратор</div>
              <div style={{ fontSize: 11, color: '#4e5670' }}>Управление клиникой</div>
            </div>
          </div>
        </div>
      </div>

      <div style={s.main}>
        <div style={s.topbar}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>
            {page === 'dashboard' ? 'Панель управления' : 'Все записи'}
          </div>
          <div style={{ fontSize: 13, color: '#8b92a8' }}>
            {new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        </div>

        <div style={s.content}>

          {page === 'dashboard' && (
            <div>
              <div style={s.statsGrid}>
                {[
                  { label: 'Всего записей',  value: stats.total,     icon: '📋', color: '#e8eaf0' },
                  { label: 'Ожидают приёма', value: stats.pending,   icon: '⏳', color: '#EF9F27' },
                  { label: 'Завершено',      value: stats.completed, icon: '✅', color: '#1D9E75' },
                  { label: 'Отменено',       value: stats.cancelled, icon: '❌', color: '#D85A30' },
                ].map(c => (
                  <div key={c.label} style={s.statCard}>
                    <div style={{ fontSize: 11, color: '#8b92a8', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{c.icon}</span>{c.label}
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 700, color: c.color, lineHeight: 1 }}>
                      {c.value}
                    </div>
                  </div>
                ))}
              </div>

              <div style={s.card}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Последние записи</div>
                {loading ? (
                  <p style={{ color: '#8b92a8', fontSize: 13 }}>Загрузка...</p>
                ) : appointments.length === 0 ? (
                  <p style={{ color: '#8b92a8', fontSize: 13 }}>Записей пока нет</p>
                ) : (
                  appointments.slice(0, 5).map(a => {
                    const st = STATUS[a.status] || STATUS.pending
                    return (
                      <div key={a.id} style={s.recentRow}>
                        <div style={{ ...s.recentAv, background: 'rgba(29,158,117,0.15)', color: '#5DCAA5' }}>
                          {a.patient_name?.[0] || '?'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{a.patient_name}</div>
                          <div style={{ fontSize: 11, color: '#8b92a8' }}>{a.doctor_name} · {a.service_title}</div>
                        </div>
                        <div style={{ fontSize: 12, color: '#8b92a8', marginRight: 12 }}>
                          {new Date(a.starts_at).toLocaleDateString('ru-RU')}
                        </div>
                        <span style={{ ...s.badge, color: st.color, background: st.bg }}>{st.text}</span>
                      </div>
                    )
                  })
                )}
                {appointments.length > 5 && (
                  <div style={{ marginTop: 12, textAlign: 'center' }}>
                    <button style={s.btnSecondary} onClick={() => setPage('appointments')}>
                      Показать все ({appointments.length})
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {page === 'appointments' && (
            <div style={s.card}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
                Все записи — {appointments.length} шт.
              </div>
              {loading ? (
                <p style={{ color: '#8b92a8', fontSize: 13 }}>Загрузка...</p>
              ) : appointments.length === 0 ? (
                <p style={{ color: '#8b92a8', fontSize: 13 }}>Записей пока нет</p>
              ) : (
                <div>
                  <div style={s.tableHeader}>
                    <span>Пациент</span>
                    <span>Врач</span>
                    <span>Услуга</span>
                    <span>Дата и время</span>
                    <span>Статус</span>
                  </div>
                  {appointments.map(a => {
                    const st = STATUS[a.status] || STATUS.pending
                    return (
                      <div key={a.id} style={s.tableRow}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{a.patient_name}</div>
                          <div style={{ fontSize: 11, color: '#8b92a8' }}>{a.patient_phone}</div>
                        </div>
                        <div style={{ fontSize: 13 }}>{a.doctor_name}</div>
                        <div style={{ fontSize: 13, color: '#8b92a8' }}>{a.service_title}</div>
                        <div style={{ fontSize: 12, color: '#8b92a8' }}>
                          {new Date(a.starts_at).toLocaleString('ru-RU', {
                            day: '2-digit', month: '2-digit', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ ...s.badge, color: st.color, background: st.bg }}>{st.text}</span>
                          <select value={a.status} onChange={e => changeStatus(a.id, e.target.value)} style={s.select}>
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
          )}

        </div>
      </div>
    </div>
  )
}

const s = {
  app: { display: 'flex', height: '100vh', background: '#0e1117', color: '#e8eaf0', fontFamily: "-apple-system,'Segoe UI',system-ui,sans-serif", fontSize: 14 },
  sidebar: { width: 220, flexShrink: 0, background: '#161b25', borderRight: '0.5px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', overflowY: 'auto' },
  sidebarLogo: { display: 'flex', alignItems: 'center', gap: 10, padding: '1.1rem 1.25rem', borderBottom: '0.5px solid rgba(255,255,255,0.07)' },
  logoIcon: { width: 32, height: 32, borderRadius: 7, background: '#0e1117', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 18 },
  navSection: { padding: '1rem 0.75rem 0.25rem', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#4e5670' },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '0.55rem 1rem', margin: '1px 0.5rem', borderRadius: 8, cursor: 'pointer', fontSize: 13, color: '#8b92a8' },
  navItemActive: { background: 'rgba(29,158,117,0.22)', color: '#5DCAA5' },
  navBadge: { marginLeft: 'auto', background: '#1D9E75', color: 'white', fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 10 },
  sidebarFooter: { marginTop: 'auto', padding: '1rem', borderTop: '0.5px solid rgba(255,255,255,0.07)' },
  adminRow: { display: 'flex', alignItems: 'center', gap: 9 },
  adminAv: { width: 32, height: 32, borderRadius: '50%', background: 'rgba(29,158,117,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#5DCAA5', flexShrink: 0 },
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  topbar: { height: 54, background: '#161b25', borderBottom: '0.5px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 1.5rem', flexShrink: 0 },
  content: { flex: 1, overflowY: 'auto', padding: '1.5rem' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: '1.5rem' },
  statCard: { background: '#161b25', border: '0.5px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.1rem 1.25rem' },
  card: { background: '#161b25', border: '0.5px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.25rem' },
  recentRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '0.5px solid rgba(255,255,255,0.05)' },
  recentAv: { width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 },
  badge: { padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 2fr 2fr', padding: '10px 12px', background: '#1e2535', borderRadius: 8, fontSize: 12, fontWeight: 600, color: '#8b92a8', marginBottom: 4 },
  tableRow: { display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 2fr 2fr', padding: '12px', borderBottom: '0.5px solid rgba(255,255,255,0.05)', alignItems: 'center' },
  select: { padding: '5px 8px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)', background: '#1e2535', color: '#e8eaf0', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' },
  btnSecondary: { background: '#1e2535', border: '0.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '8px 16px', color: '#e8eaf0', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' },
}