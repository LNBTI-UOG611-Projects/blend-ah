
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './components/layout/AdminLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AdminLogin from './pages/AdminLogin'
import MiniAppManagement from './pages/MiniAppManagement'
import UserManagement from './pages/UserManagement'
import DeveloperManagement from './pages/DeveloperManagement'
import { AuthProvider } from './context/AuthContext'
import './App.css'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AdminLogin />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Navigate to="/mini-apps" replace />} />
              <Route path="/mini-apps" element={<MiniAppManagement />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/developers" element={<DeveloperManagement />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
