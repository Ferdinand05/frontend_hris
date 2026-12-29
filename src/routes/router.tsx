import { createBrowserRouter, Navigate } from 'react-router'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { LoginView } from '@/pages/auth/LoginView'
import { DashboardView } from '@/pages/admin/DashboardView'
import { CompaniesView } from '@/pages/admin/CompaniesView'
import { DepartmentsView } from '@/pages/admin/DepartmentsView'
import { PositionsView } from '@/pages/admin/PositionsView'
import { UsersView } from '@/pages/admin/UsersView'
import { EmployeeListView } from '@/pages/admin/employees/EmployeeListView'
import { EmployeeCreateView } from '@/pages/admin/employees/EmployeeCreateView'
import { EmployeeEditView } from '@/pages/admin/employees/EmployeeEditView'
import { EmployeeDetailView } from '@/pages/admin/employees/EmployeeDetailView'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/admin" replace />,
  },
  {
    path: '/login',
    element: <LoginView />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/admin',
        element: <DashboardLayout />,
        children: [
          { index: true, element: <DashboardView /> },
          { path: 'companies', element: <CompaniesView /> },
          { path: 'departments', element: <DepartmentsView /> },
          { path: 'positions', element: <PositionsView /> },
          { path: 'users', element: <UsersView /> },
          { path: 'employees', element: <EmployeeListView /> },
          { path: 'employees/new', element: <EmployeeCreateView /> },
          { path: 'employees/:id', element: <EmployeeDetailView /> },
          { path: 'employees/:id/edit', element: <EmployeeEditView /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/admin" replace />,
  },
])
