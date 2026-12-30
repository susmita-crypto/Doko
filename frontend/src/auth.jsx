import { createContext, useContext, useEffect, useState } from 'react'
import { getPrivate, loadSession, post, saveSession } from './api'

const Auth = createContext(null)
export const useAuth = () => useContext(Auth)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession()?.user || null)

  // When the page opens, check that the saved login still works.
  useEffect(() => {
    if (!loadSession()) return
    getPrivate('/me/').then(setUser).catch((error) => { if (error.status === 401) { saveSession(null); setUser(null) } })
  }, [])

  const enter = async (path, form) => {
    const session = await post(path, form)
    saveSession(session)
    setUser(session.user)
  }
  const logout = async () => {
    const session = loadSession()
    saveSession(null)
    setUser(null)
    if (session) await post('/logout/', { refresh: session.refresh }).catch(() => {})
  }
  const register = async (form) => {
    await post('/register/', form)
  }
  return <Auth.Provider value={{ user, login: (f) => enter('/login/', f), register, logout }}>{children}</Auth.Provider>
}
