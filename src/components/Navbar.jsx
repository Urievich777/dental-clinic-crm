import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>🏥 CRM Клиники</div>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>Главная</Link>
        <Link to="/appointments" style={styles.link}>Записи</Link>
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 40px', background: '#1e3a5f', color: '#fff'
  },
  logo: { fontSize: '20px', fontWeight: '600' },
  links: { display: 'flex', gap: '24px' },
  link: { textDecoration: 'none', color: '#93c5fd', fontWeight: '500' }
}