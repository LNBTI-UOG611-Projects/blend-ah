import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { getToken, setSessionEndedHandler, setToken } from '../services/apiClient'
import { adminLogin, adminLogout, getAdminProfile } from '../services/authService'
import type { AdminProfile } from '../types/auth'
import { AdminAuthContext } from './adminAuth'
import type { AdminAuthValue } from './adminAuth'

export default function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AdminAuthValue['status']>(
    getToken() ? 'loading' : 'signedOut'
  )
  const [admin, setAdmin] = useState<AdminProfile | null>(null)
  const [notice, setNotice] = useState('')

  const endSession = useCallback((message: string) => {
    setToken(null)
    setAdmin(null)
    setNotice(message)
    setStatus('signedOut')
  }, [])

  useEffect(() => {
    setSessionEndedHandler(endSession)
    return () => setSessionEndedHandler(null)
  }, [endSession])

  // Page refresh: check that the saved token still works
  useEffect(() => {
    if (!getToken()) return
    let cancelled = false
    getAdminProfile()
      .then(profile => {
        if (cancelled) return
        setAdmin(profile)
        setStatus('signedIn')
      })
      .catch(error => {
        if (!cancelled) endSession(error instanceof Error ? error.message : '')
      })
    return () => {
      cancelled = true
    }
  }, [endSession])

  const signIn = useCallback(async (email: string, password: string) => {
    const { accessToken } = await adminLogin(email, password)
    setToken(accessToken)
    try {
      setAdmin(await getAdminProfile())
    } catch (error) {
      setToken(null)
      throw error
    }
    setNotice('')
    setStatus('signedIn')
  }, [])

  const signOut = useCallback(async () => {
    try {
      await adminLogout() // the backend revokes this token
    } catch {
      // still log out in this browser if the server can't be reached
    }
    endSession('')
  }, [endSession])

  const value = useMemo(
    () => ({ status, admin, notice, signIn, signOut }),
    [status, admin, notice, signIn, signOut]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
