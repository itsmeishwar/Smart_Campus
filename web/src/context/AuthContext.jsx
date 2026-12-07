import { createContext, useContext, useState } from 'react'
import { login as apiLogin } from '../api/auth'
import { getConfig } from '../api/config'

const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const login = async (u, p) => {
    const res = await apiLogin(u, p)
    localStorage.setItem('token', res.token)
    localStorage.setItem('user', JSON.stringify(res.user))
    setToken(res.token); setUser(res.user)
    return res
  }
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); localStorage.removeItem('mock_role'); localStorage.removeItem('mock_name'); setToken(null); setUser(null) }
  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
