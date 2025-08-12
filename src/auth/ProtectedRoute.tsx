import { Navigate, Outlet } from 'react-router'
import AppHeader from '../components/AppHeader'

export default function ProtectedRoute() {
  const isCookieAuthenticated = getCookie('auth') === 'true'
  if (!isCookieAuthenticated) return <Navigate to="/login" replace />
  return (
    <div className="app-shell">
      <AppHeader />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

function getCookie(name: string): string | null {
  const nameEq = `${encodeURIComponent(name)}=`
  const parts = document.cookie.split(';')
  for (const part of parts) {
    const trimmed = part.trim()
    if (trimmed.startsWith(nameEq)) {
      return decodeURIComponent(trimmed.substring(nameEq.length))
    }
  }
  return null
}


