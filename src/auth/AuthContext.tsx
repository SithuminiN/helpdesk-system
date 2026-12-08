import { createContext, useContext } from 'react'
import type { Role } from '../types'

// Frontend 1's real auth provider must supply this same shape (extra fields are fine).
export interface AuthUser { id: number; name: string; role: Role }
export const AuthContext = createContext<{ user: AuthUser | null; token: string | null }>({ user: null, token: null })
export const useAuth = () => useContext(AuthContext)
