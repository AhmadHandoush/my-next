'use client'

import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = sessionStorage.getItem('hnd_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const setUserFromAuth = (userData) => {
    setUser(userData)
    if (userData) {
      sessionStorage.setItem('hnd_user', JSON.stringify(userData))
    } else {
      sessionStorage.removeItem('hnd_user')
    }
  }

  const logout = () => {
    setUser(null)
    sessionStorage.removeItem('hnd_user')
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, setUserFromAuth, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
