import { createContext, useContext } from 'react'
const C = createContext()
export function NavProvider({ navigate, params, children }) {
  return <C.Provider value={{ navigate, params }}>{children}</C.Provider>
}
export function useNav() { return useContext(C) }