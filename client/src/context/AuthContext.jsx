import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/profile')
      .then(({ data }) => setUser(data.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    async login(email, password) {
      const { data } = await api.post('/auth/login', { email, password })
      setUser(data.data.user)
      return data.data
    },
    async register(name, email, password) {
      const { data } = await api.post('/auth/register', { name, email, password })
      setUser(data.data.user)
      return data.data
    },
    async logout() {
      await api.post('/auth/logout')
      setUser(null)
    },
    async updateProfile(profile) {
      const { data } = await api.put('/auth/profile', profile)
      setUser(data.data)
      return data.data
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
