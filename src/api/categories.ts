import { request } from './client'
import type { Category, Priority } from '../types'

export const listCategories = () => request<Category[]>('GET', '/api/categories')
export const createCategory = (b: { name: string; defaultAgentId: number | null }) => request<Category>('POST', '/api/categories', b)
export const updateCategory = (id: number, b: Partial<Omit<Category, 'id'>>) => request<Category>('PATCH', `/api/categories/${id}`, b)
export const listPriorities = () => request<Priority[]>('GET', '/api/priorities')
