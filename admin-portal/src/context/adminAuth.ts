import { createContext, useContext } from 'react'
import type { AdminProfile } from '../types/auth'

export interface AdminAuthValue {
  status: 'loading' | 'signedOut' | 'signedIn'
  admin: AdminProfile | null
  /** Why the last session ended, shown on the login page. */
  notice: string
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

export const AdminAuthContext = createContext<AdminAuthValue | null>(null)

export function useAdminAuth(): AdminAuthValue {
  const value = useContext(AdminAuthContext)
  if (!value) throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  return value
}
