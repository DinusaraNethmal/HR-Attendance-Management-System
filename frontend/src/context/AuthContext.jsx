import { useMemo, useState } from 'react'
import { loginUser } from '../services/authService'
import AuthContext from './authContextStore'

const AUTH_STORAGE_KEY = 'lesstaxi-auth'

function readStoredAuth() {
  try {
    const localAuth = localStorage.getItem(AUTH_STORAGE_KEY)
    const sessionAuth = sessionStorage.getItem(AUTH_STORAGE_KEY)
    const stored = localAuth || sessionAuth

    return stored ? JSON.parse(stored) : null
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    sessionStorage.removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

function storeAuth(auth, rememberMe) {
  const serialized = JSON.stringify(auth)

  localStorage.removeItem(AUTH_STORAGE_KEY)
  sessionStorage.removeItem(AUTH_STORAGE_KEY)

  if (rememberMe) {
    localStorage.setItem(AUTH_STORAGE_KEY, serialized)
  } else {
    sessionStorage.setItem(AUTH_STORAGE_KEY, serialized)
  }
}

function clearStoredAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  sessionStorage.removeItem(AUTH_STORAGE_KEY)
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  const login = async ({ email, password, rememberMe }) => {
    const response = await loginUser({ email, password })
    const nextAuth = {
      token: response.token,
      user: response.user,
    }

    storeAuth(nextAuth, rememberMe)
    setAuth(nextAuth)

    return nextAuth
  }

  const updateUser = (updates) => {
    setAuth((currentAuth) => {
      if (!currentAuth) {
        return currentAuth
      }

      const updatedAuth = {
        ...currentAuth,
        user: {
          ...currentAuth.user,
          ...updates,
        },
      }
      const rememberMe = Boolean(localStorage.getItem(AUTH_STORAGE_KEY))

      storeAuth(updatedAuth, rememberMe)
      return updatedAuth
    })
  }

  const logout = () => {
    clearStoredAuth()
    setAuth(null)
  }

  const value = useMemo(
    () => ({
      auth,
      user: auth?.user || null,
      token: auth?.token || null,
      isAuthenticated: Boolean(auth?.token),
      login,
      logout,
      updateUser,
    }),
    [auth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

