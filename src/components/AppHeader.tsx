import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'

export default function AppHeader() {
  const { userEmail, logout } = useAuth()
  const navigate = useNavigate()
  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="app-header">
      <div className="app-header__left">
        <div className="app-brand">MyApp</div>
        <nav className="app-nav">
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>Dashboard</NavLink>
          <NavLink to="/clients" className={({ isActive }) => (isActive ? 'active' : '')}>Clients</NavLink>
        </nav>
      </div>
      <div className="app-header__right">
        <span className="app-user">{userEmail}</span>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  )
}


