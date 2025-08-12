import { createContext, useContext, useEffect, useMemo, useState } from 'react'

type AuthContextValue = {
  isAuthenticated: boolean
  userEmail: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)

  useEffect(() => {
    const storedAuth = getCookie('auth') === 'true'
    const storedEmail = getCookie('email')
    setIsAuthenticated(storedAuth)
    setUserEmail(storedAuth ? storedEmail : null)
  }, [])

  const login = async (email: string, password: string) => {
    const validEmail = 'admin@email.com'
    const validPassword = 'admin@123'

    if (email === validEmail && password === validPassword) {
      // 60 minutes in seconds
      const maxAgeSeconds = 60 * 60
      setCookie('auth', 'true', maxAgeSeconds)
      setCookie('email', email, maxAgeSeconds)
      setIsAuthenticated(true)
      setUserEmail(email)
      return
    }

    throw new Error('Invalid email or password')
  }

  const logout = () => {
    deleteCookie('auth')
    deleteCookie('email')
    setIsAuthenticated(false)
    setUserEmail(null)
  }

  const value = useMemo(
    () => ({ isAuthenticated, userEmail, login, logout }),
    [isAuthenticated, userEmail]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/`;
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

function deleteCookie(name: string) {
  document.cookie = `${encodeURIComponent(name)}=; Max-Age=0; Path=/`;
}


