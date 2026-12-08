import type { ReactNode } from 'react'
import { Navigate, Route } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ToastProvider } from '../components/shared/ui'
import type { Role } from '../types'
import DashboardPage from '../pages/DashboardPage'
import ReportsPage from '../pages/ReportsPage'
import UsersPage from '../pages/UsersPage'
import CategoriesPage from '../pages/CategoriesPage'
import PrioritiesPage from '../pages/PrioritiesPage'
import ArticlesAdminPage from '../pages/ArticlesAdminPage'

const ALL: Role[] = ['Customer', 'Agent', 'Admin'], STAFF: Role[] = ['Agent', 'Admin']

// Frontend 1: use this list for role-aware navigation, and mount `frontend4Routes` inside your protected layout.
export const frontend4Nav: { to: string; label: string; roles: Role[] }[] = [
  { to: '/dashboard', label: 'Dashboard', roles: ALL },
  { to: '/reports', label: 'Reports', roles: STAFF },
  { to: '/admin/users', label: 'Users', roles: ['Admin'] },
  { to: '/admin/categories', label: 'Categories', roles: ['Admin'] },
  { to: '/admin/priorities', label: 'Priorities', roles: ['Admin'] },
  { to: '/admin/knowledge-base', label: 'Knowledge base', roles: STAFF },
]

function Guard({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <div className="empty"><h2>You don’t have access to this page</h2><p>Ask an Admin if you need it.</p></div>
  return <ToastProvider>{children}</ToastProvider>
}
const page = (path: string, roles: Role[], el: ReactNode) => <Route key={path} path={path} element={<Guard roles={roles}>{el}</Guard>} />

export const frontend4Routes = (
  <>
    {page('/dashboard', ALL, <DashboardPage />)}
    {page('/reports', STAFF, <ReportsPage />)}
    {page('/admin/users', ['Admin'], <UsersPage />)}
    {page('/admin/categories', ['Admin'], <CategoriesPage />)}
    {page('/admin/priorities', ['Admin'], <PrioritiesPage />)}
    {page('/admin/knowledge-base', STAFF, <ArticlesAdminPage />)}
  </>
)
