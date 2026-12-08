import { request, qs } from './client'
import type { Article } from '../types'

type Body = { title: string; body: string; categoryId: number; published: boolean }
export const listArticles = (search = '') => request<Article[]>('GET', '/api/articles' + qs({ search }))
export const createArticle = (b: Body) => request<Article>('POST', '/api/articles', b)
export const updateArticle = (id: number, b: Partial<Body>) => request<Article>('PATCH', `/api/articles/${id}`, b)
