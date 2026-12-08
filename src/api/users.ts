import { request } from './client'
import type { Role, User } from '../types'

export const listUsers = () => request<User[]>('GET', '/api/users')
export const createUser = (b: { name: string; email: string; password: string; role: Role }) => request<User>('POST', '/api/users', b)
export const updateUser = (id: number, b: Partial<Pick<User, 'name' | 'email' | 'role' | 'active'>>) => request<User>('PATCH', `/api/users/${id}`, b)
