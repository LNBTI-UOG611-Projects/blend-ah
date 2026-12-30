import { NavLink } from 'react-router-dom'
import { useAdminAuth } from '../../context/adminAuth'

export default function Sidebar() {
  const { admin, signOut } = useAdminAuth()

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">B</div>
        <div>
          <h2>Blend-Ah</h2>
          <span>Admin Portal</span>
        </div>
      </div>

      <div className="sidebar-label">MAIN MENU</div>

      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) =>
          `nav-item ${isActive ? 'active' : ''}`
        }>
          <span className="nav-icon">▦</span>
          Dashboard
        </NavLink>

        <NavLink to="/mini-apps" className={({ isActive }) =>
          `nav-item ${isActive ? 'active' : ''}`
        }>
          <span className="nav-icon">▣</span>
          Mini Apps
        </NavLink>

        <NavLink to="/users" className={({ isActive }) =>
          `nav-item ${isActive ? 'active' : ''}`
        }>
          <span className="nav-icon">♙</span>
          User Management
        </NavLink>
      </nav>

      <NavLink to="/notifications" className={({ isActive }) =>
          `nav-item ${isActive ? 'active' : ''}`
      }>
        <span className="nav-icon">♧</span>
        Notifications
      </NavLink>

      <div className="sidebar-bottom">
        <div className="admin-profile">
          <div className="avatar">{admin?.fullName.charAt(0).toUpperCase()}</div>
          <div>
            <strong>{admin?.fullName}</strong>
            <span>{admin?.email}</span>
          </div>
        </div>
        <button type="button" className="logout-btn" onClick={() => void signOut()}>
          Log out
        </button>
      </div>
    </aside>
  )
}
