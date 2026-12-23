
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'

import {
  login as loginRequest,
  logout as logoutRequest,
  getStoredAuth,
  type AuthResponse,
} from '../services/authService'

interface AuthContextType {
  user: AuthResponse | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(() => getStoredAuth())

  const handleLogin = async (email: string, password: string) => {
    const auth = await loginRequest(email, password)
    setUser(auth)
  }

  const handleLogout = async () => {
    await logoutRequest()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user?.accessToken),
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
