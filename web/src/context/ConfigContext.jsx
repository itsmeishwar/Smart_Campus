import { createContext, useContext, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from './AuthContext'
import { useTheme } from './ThemeContext'
import { getConfig } from '../api/config'

const Ctx = createContext(null)

export function ConfigProvider({ children }) {
  const { user } = useAuth()
  const { palette, setPalette } = useTheme()
  const { data } = useQuery({
    queryKey: ['config', user?.id, user?.role],
    queryFn: getConfig,
    enabled: Boolean(user),
  })

  // Sync ONLY the institution palette (an admin choice shared by every role).
  // Light/dark is a personal toggle and must never be overwritten here.
  const institutionPalette = data?.institution?.theme?.palette
  const appliedRef = useRef(null)

  useEffect(() => {
    if (!institutionPalette) return
    if (appliedRef.current === institutionPalette) return
    appliedRef.current = institutionPalette
    if (institutionPalette !== palette) setPalette(institutionPalette)
  }, [institutionPalette, palette, setPalette])

  return <Ctx.Provider value={data}>{children}</Ctx.Provider>
}

export const useConfig = () => useContext(Ctx)
