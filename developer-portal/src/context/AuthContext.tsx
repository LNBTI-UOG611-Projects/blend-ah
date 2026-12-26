
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import {
  login as loginApi,
  type AuthResponse,
} from '../services/authService'

interface AuthContextType {
  user: AuthResponse | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(() => {
    const savedUser = sessionStorage.getItem('developer_user')
    return savedUser ? JSON.parse(savedUser) as AuthResponse : null
  })

  const [token, setToken] = useState<string | null>(() => {
    return sessionStorage.getItem('developer_token')
  })

  async function handleLogin(email: string, password: string) {
    const response = await loginApi({ email, password })

    setUser(response)
    setToken(response.accessToken)

    sessionStorage.setItem('developer_user', JSON.stringify(response))
    sessionStorage.setItem('developer_token', response.accessToken)
  }

  function handleLogout() {
    setUser(null)
    setToken(null)

    sessionStorage.removeItem('developer_user')
    sessionStorage.removeItem('developer_token')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        login: handleLogin,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
