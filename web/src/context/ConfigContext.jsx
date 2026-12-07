import { createContext, useContext } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from './AuthContext'
import { getConfig } from '../api/config'
const Ctx = createContext(null)
export function ConfigProvider({ children }) {
  const { user } = useAuth()
  const { data } = useQuery({
    queryKey: ['config', user?.id, user?.role],
    queryFn: getConfig,
    enabled: Boolean(user),
  })
  return <Ctx.Provider value={data}>{children}</Ctx.Provider>
}
export const useConfig = () => useContext(Ctx)
