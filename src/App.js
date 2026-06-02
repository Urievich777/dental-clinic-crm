import { useState, useEffect } from 'react'
import api from './api'

export default function App() {
  const [step, setStep] = useState(1)
  const [state, setState] = useState({ service: null, doctor: null, date: null, time: null })
  const [doctors, setDoctors] = useState([])
  const [services, setServices] = useState([])
  const [form, setForm] = useState({ name: '', surname: '', phone: '', comment: '' })
  const [success, setSuccess] = useState(false)
  const [calYear, setCalYear] = useState(new Date().getFullYear())
  const [calMonth, setCalMonth] = useState(new Date().getMonth())

  const allTimes = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30']
  const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']

  useEffect(() => {
    api.get('/doctors').then(r => setDoctors(r.data)).catch(() => {})
    api.get('/services').then(r => setServices(r.data)).catch(() => {})
  }, [])

  const selectDate = (iso) => {
    setState(prev => ({ ...prev, date: iso, time: null }))
  }

  const changeMonth = (dir) => {
    let m = calMonth + dir, y = calYear
    if (m > 11) { m = 0; y++ }
    if (m < 0) { m = 11; y-- }
    setCalMonth(m); setCalYear(y)
  }

  const renderCalendar = () => {
    const today = new Date(); today.setHours(0,0,0,0)
    const first = new Date(calYear, calMonth, 1)
    const startDay = (first.getDay() + 6) % 7
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate()
    const days = []
    for (let i = 0; i < startDay; i++) days.push(<div key={'e'+i} style={s.calDay}></div>)
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(calYear, calMonth, d)
      const iso = `${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
      const past = dt < today
      const selected = state.date === iso
      const isToday = dt.toDateString() === today.toDateString()
      days.push(
        <div key={d} onClick={() => !past && selectDate(iso)}
          style={{
            ...s.calDay,
            ...(past ? s.calDayPast : {}),
            ...(selected ? s.calDaySelected : {}),
            ...(isToday && !selected ? { borderColor: '#0F6E56' } : {})
          }}>
          {d}
        </div>
      )
    }
    return days
  }

  const submitBooking = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        await api.post('/auth/register', {
          name: form.name + ' ' + form.surname,
          phone: form.phone,
          email: form.phone + '@temp.com',
          password: form.phone
        })
        const login = await api.post('/auth/login', {
          email: form.phone + '@temp.com',
          password: form.phone
        })
        localStorage.setItem('token', login.data.token)
      }
      const starts_at = `${state.date}T${state.time}:00`
      await api.post('/appointments', {
        doctor_id: state.doctor.id,
        service_id: state.service.id,
        starts_at
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
    } catch(e) {
      console.log(e)
    }
    setSuccess(true)
  }

  const reset = () => {
    setSuccess(false)
    setStep(1)
    setState({ service: null, doctor: null, date: null, time: null })
    setForm({ name: '', surname: '', phone: '', comment: '' })
  }

  if (success) return (
    <div style={s.layout}>
      <div style={s.topbar}>
        <div style={s.logo}>
          <div style={s.logoIcon}>🦷</div>
          Стоматология
        </div>
      </div>
      <div style={s.main}>
        <div style={s.container}>
          <div style={{ ...s.card, textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
            <h2 style={{ color: '#5DCAA5', marginBottom: 8 }}>Запись подтверждена!</h2>
            <p style={{ color: '#8b92a8', marginBottom: 8 }}>
              {form.name} {form.surname}, ваш визит успешно зарегистрирован.
            </p>
            <p style={{ color: '#8b92a8', marginBottom: 24 }}>
              {state.doctor?.name} · {state.service?.title} · {state.date} в {state.time}
            </p>
            <button style={s.btnPrimary} onClick={reset}>
              Записаться ещё раз
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div style={s.layout}>
      <div style={s.topbar}>
        <div style={s.logo}>
          <div style={s.logoIcon}>🦷</div>
          Стоматология
        </div>
        <div style={{ fontSize: 13, color: '#8b92a8', display: 'flex', alignItems: 'center', gap: 6 }}>
          📞 +7 (999) 000-00-00
        </div>
      </div>

      <div style={s.main}>
        <div style={s.container}>

          <div style={s.steps}>
            {['Услуга','Врач','Дата и время','Контакты'].map((label, i) => (
              <div key={i} style={{
                ...s.stepTab,
                ...(step === i+1 ? s.stepActive : {}),
                ...(step > i+1 ? s.stepDone : {}),
                ...(i < 3 ? { borderRight: '0.5px solid rgba(255,255,255,0.08)' } : {})
              }}>
                <div style={{
                  ...s.stepNum,
                  ...(step === i+1 ? s.stepNumActive : {}),
                  ...(step > i+1 ? s.stepNumDone : {})
                }}>
                  {step > i+1 ? '✓' : i+1}
                </div>
                {label}
              </div>
            ))}
          </div>

          {step === 1 && (
            <div style={s.card}>
              <div style={s.cardTitle}>Выберите услугу</div>
              <div style={s.serviceGrid}>
                {services.map(sv => (
                  <div key={sv.id}
                    onClick={() => setState(st => ({ ...st, service: sv }))}
                    style={{
                      ...s.serviceBtn,
                      ...(state.service?.id === sv.id ? s.serviceBtnSelected : {})
                    }}>
                    <div style={{ fontSize: 22, marginBottom: 8 }}>🦷</div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{sv.title}</div>
                    <div style={{ fontSize: 11, color: '#8b92a8', marginTop: 3 }}>
                      {sv.duration_min} мин · {sv.price} ₽
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  style={{ ...s.btnPrimary, ...(!state.service ? s.btnDisabled : {}) }}
                  disabled={!state.service}
                  onClick={() => setStep(2)}>
                  Далее →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={s.card}>
              <div style={s.cardTitle}>Выберите врача</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {doctors.map(d => (
                  <div key={d.id}
                    onClick={() => setState(st => ({ ...st, doctor: d }))}
                    style={{
                      ...s.doctorCard,
                      ...(state.doctor?.id === d.id ? s.doctorSelected : {})
                    }}>
                    <div style={{ ...s.avatar, background: 'rgba(29,158,117,0.2)', color: '#5DCAA5' }}>
                      {d.name[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{d.name}</div>
                      <div style={{ fontSize: 12, color: '#8b92a8' }}>{d.specialty}</div>
                    </div>
                    {state.doctor?.id === d.id && <span style={{ color: '#5DCAA5' }}>✓</span>}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
                <button style={s.btnSecondary} onClick={() => setStep(1)}>← Назад</button>
                <button
                  style={{ ...s.btnPrimary, ...(!state.doctor ? s.btnDisabled : {}) }}
                  disabled={!state.doctor}
                  onClick={() => setStep(3)}>
                  Далее →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={s.card}>
              <div style={s.cardTitle}>Выберите дату и время</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{months[calMonth]} {calYear}</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button style={s.calNav} onClick={() => changeMonth(-1)}>‹</button>
                  <button style={s.calNav} onClick={() => changeMonth(1)}>›</button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 16 }}>
                {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => (
                  <div key={d} style={{ textAlign: 'center', fontSize: 11, color: '#555e75', padding: '4px 0' }}>{d}</div>
                ))}
                {renderCalendar()}
              </div>
              {state.date && (
                <div>
                  <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#555e75', marginBottom: 10 }}>
                    Доступное время
                  </div>
                  {[0, 6].includes(new Date(state.date).getDay())
                    ? <p style={{ color: '#8b92a8', fontSize: 13 }}>Суббота и воскресенье — выходные дни</p>
                    : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 6 }}>
                        {allTimes.map(t => (
                          <div key={t}
                            onClick={() => setState(st => ({ ...st, time: t }))}
                            style={{ ...s.timeBtn, ...(state.time === t ? s.timeBtnSelected : {}) }}>
                            {t}
                          </div>
                        ))}
                      </div>
                  }
                </div>
              )}
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
                <button style={s.btnSecondary} onClick={() => setStep(2)}>← Назад</button>
                <button
                  style={{ ...s.btnPrimary, ...(!state.date || !state.time ? s.btnDisabled : {}) }}
                  disabled={!state.date || !state.time}
                  onClick={() => setStep(4)}>
                  Далее →
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={s.card}>
              <div style={s.cardTitle}>Ваши контакты</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <div style={s.fieldLabel}>Имя</div>
                  <input style={s.input} placeholder="Иван"
                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div>
                  <div style={s.fieldLabel}>Фамилия</div>
                  <input style={s.input} placeholder="Иванов"
                    value={form.surname} onChange={e => setForm(f => ({ ...f, surname: e.target.value }))} />
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={s.fieldLabel}>Телефон</div>
                <input style={s.input} placeholder="+7 (999) 000-00-00"
                  value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <div style={s.fieldLabel}>Комментарий (необязательно)</div>
                <textarea style={{ ...s.input, height: 80, resize: 'none' }}
                  placeholder="Пожелания или уточнения..."
                  value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} />
              </div>
              <div style={{ background: '#1e2535', borderRadius: 10, padding: '1rem', marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#8b92a8', marginBottom: 8, fontWeight: 600 }}>Итог записи</div>
                {[
                  ['Услуга', state.service?.title],
                  ['Врач', state.doctor?.name],
                  ['Дата', state.date],
                  ['Время', state.time],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                    <span style={{ color: '#8b92a8' }}>{k}</span>
                    <span style={{ color: '#e8eaf0', fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button style={s.btnSecondary} onClick={() => setStep(3)}>← Назад</button>
                <button
                  style={{ ...s.btnPrimary, ...(!form.name || !form.phone ? s.btnDisabled : {}) }}
                  disabled={!form.name || !form.phone}
                  onClick={submitBooking}>
                  Подтвердить запись ✓
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

const s = {
  layout: { minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#0e1117', color: '#e8eaf0', fontFamily: "-apple-system,'Segoe UI',system-ui,sans-serif" },
  topbar: { background: '#161b25', borderBottom: '0.5px solid rgba(255,255,255,0.08)', padding: '0 2rem', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 },
  logo: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 16, fontWeight: 600 },
  logoIcon: { width: 34, height: 34, borderRadius: 8, background: '#1D9E75', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 },
  main: { flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '2rem 1rem' },
  container: { width: '100%', maxWidth: 780 },
  steps: { display: 'flex', marginBottom: '1.5rem', background: '#161b25', border: '0.5px solid rgba(255,255,255,0.08)', borderRadius: 14, overflow: 'hidden' },
  stepTab: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '0.75rem 0.5rem', fontSize: 12, color: '#555e75', cursor: 'default' },
  stepActive: { background: 'rgba(29,158,117,0.12)', color: '#5DCAA5' },
  stepDone: { color: '#1D9E75' },
  stepNum: { width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, background: '#1e2535' },
  stepNumActive: { background: '#1D9E75', color: 'white' },
  stepNumDone: { background: 'rgba(29,158,117,0.2)', color: '#5DCAA5' },
  card: { background: '#161b25', border: '0.5px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '1.5rem', marginBottom: '1rem' },
  cardTitle: { fontSize: 14, fontWeight: 600, marginBottom: '1.25rem', letterSpacing: '0.01em' },
  serviceGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 },
  serviceBtn: { background: '#1e2535', border: '1.5px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '1rem', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', transition: 'all 0.15s' },
  serviceBtnSelected: { borderColor: '#1D9E75', background: 'rgba(29,158,117,0.2)' },
  doctorCard: { background: '#1e2535', border: '1.5px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', transition: 'all 0.15s' },
  doctorSelected: { borderColor: '#1D9E75', background: 'rgba(29,158,117,0.2)' },
  avatar: { width: 46, height: 46, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0 },
  calDay: { aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 7, fontSize: 13, cursor: 'pointer', border: '1.5px solid transparent', color: '#e8eaf0' },
  calDayPast: { color: '#555e75', cursor: 'default' },
  calDaySelected: { background: '#1D9E75', color: 'white', borderColor: '#1D9E75' },
  calNav: { background: '#1e2535', border: '0.5px solid rgba(255,255,255,0.14)', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', color: '#e8eaf0', fontSize: 14 },
  timeBtn: { border: '1.5px solid rgba(255,255,255,0.08)', borderRadius: 7, padding: '7px 4px', textAlign: 'center', fontSize: 13, fontWeight: 500, cursor: 'pointer', background: '#1e2535', color: '#e8eaf0' },
  timeBtnSelected: { background: '#1D9E75', color: 'white', borderColor: '#1D9E75' },
  input: { width: '100%', padding: '10px 12px', background: '#1e2535', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e8eaf0', fontSize: 14, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' },
  fieldLabel: { fontSize: 12, color: '#8b92a8', marginBottom: 6 },
  btnPrimary: { background: '#1D9E75', border: 'none', borderRadius: 8, padding: '10px 20px', color: 'white', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit' },
  btnSecondary: { background: '#1e2535', border: '0.5px solid rgba(255,255,255,0.14)', borderRadius: 8, padding: '10px 16px', color: '#e8eaf0', fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit' },
  btnDisabled: { opacity: 0.4, cursor: 'not-allowed' },
}