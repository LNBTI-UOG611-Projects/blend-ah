import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AdminLayout from './components/layout/AdminLayout'
import AdminAuthProvider from './context/AdminAuthProvider'
import AdminLogin from './pages/AdminLogin'
import MiniAppManagement from './pages/MiniAppManagement'
import UserManagement from './pages/UserManagement'
import Notifications from './pages/Notifications'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <Routes>
          <Route path="/login" element={<AdminLogin />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Navigate to="/mini-apps" replace />} />
              <Route path="/mini-apps" element={<MiniAppManagement />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </AdminAuthProvider>
    </BrowserRouter>
  )
}
