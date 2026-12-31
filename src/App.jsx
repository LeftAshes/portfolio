import { Routes, Route, NavLink } from 'react-router-dom'
import About from './pages/About.jsx'
import Career from './pages/Career.jsx'
import Projects from './pages/Projects.jsx'
import Skills from './pages/Skills.jsx'
import styles from './App.module.css'

const navigation = [
  { to: '/', label: '소개', end: true },
  { to: '/career', label: '경력사항' },
  { to: '/skills', label: '기술 스택' },
  { to: '/projects', label: '참여 프로젝트' },
]

export default function App() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}><span>CMH</span><small>GAME CLIENT DEVELOPER</small></div>
        <nav className={styles.nav} aria-label="주요 메뉴">
          {navigation.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive ? styles.activeLink : styles.link
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<About />} />
          <Route path="/career" element={<Career />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/projects" element={<Projects />} />
        </Routes>
      </main>
    </div>
  )
}
