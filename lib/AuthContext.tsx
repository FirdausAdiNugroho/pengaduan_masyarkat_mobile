import { clearAuth, getUser, setAuth, User } from '@/lib/auth'
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

interface AuthContextValue {
  user: User | null
  loading: boolean
  signIn: (user: User, token: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  signIn: async () => {},
  signOut: async () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getUser().then((u) => {
      setUser(u)
      setLoading(false)
    })
  }, [])

  const signIn = useCallback(async (u: User, token: string) => {
    await setAuth(u, token)
    setUser(u)
  }, [])

  const signOut = useCallback(async () => {
    await clearAuth()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
