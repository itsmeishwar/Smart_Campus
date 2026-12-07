import { createContext, useContext } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getConfig } from '../api/config'
const Ctx = createContext(null)
export function ConfigProvider({ children }) {
  const { data } = useQuery({ queryKey: ['config'], queryFn: getConfig })
  return <Ctx.Provider value={data}>{children}</Ctx.Provider>
}
export const useConfig = () => useContext(Ctx)
