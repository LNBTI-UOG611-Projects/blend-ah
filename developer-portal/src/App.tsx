
import { useState } from 'react'
import './App.css'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import DeveloperProfilePage from './pages/DeveloperProfilePage'

type Page = 'Dashboard' | 'My Applications' | 'Developer Profile' | 'Submission History'

const menuItems: { name: Page; icon: string }[] = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'My Applications', icon: '▣' },
  { name: 'Developer Profile', icon: '♙' },
  { name: 'Submission History', icon: '◷' },
]

function App() {
  const [activePage, setActivePage] = useState<Page>('Dashboard')
  const { isAuthenticated, logout, user } = useAuth()

if (!isAuthenticated) {
  return <LoginPage />
}

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">B</div>
          <div>
            <h2>Blend-Ah</h2>
            <span>Developer Portal</span>
          </div>
        </div>

        <div className="menu-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need help?</strong>
            <p>Contact our support team for assistance.</p>
            <button onClick={() => alert('Support contact will be available soon.')}>
              Contact Support
            </button>
          </div>

          <button className="logout-button" onClick={logout}>
  ⇥ <span>Logout</span>
</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Developer Portal / {activePage}</div>
            <h1>{activePage}</h1>
          </div>

          <div className="topbar-user">
            <div className="notification">♧</div>
            <div className="avatar">D</div>
            <div className="user-info">
              <strong>{user?.fullName || 'Developer'}</strong>
              <span>Developer Account</span>
            </div>
          </div>
        </header>

        {activePage === 'Dashboard' && (
          <section className="page-content">
            <div className="welcome-banner">
              <div>
                <span className="welcome-tag">DEVELOPER WORKSPACE</span>
                <h2>Welcome to Blend-Ah!</h2>
                <p>Manage your developer profile and applications from one place.</p>
              </div>
              <div className="welcome-art">🚀</div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Overview</h2>
                <p>Here is a summary of your developer workspace.</p>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon blue">▣</div>
                <span>Total Applications</span>
                <strong>0</strong>
                <small>Your submitted applications</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">◷</div>
                <span>Pending Reviews</span>
                <strong>0</strong>
                <small>Applications awaiting review</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <span>Approved</span>
                <strong>0</strong>
                <small>Approved applications</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple">↗</div>
                <span>Published</span>
                <strong>0</strong>
                <small>Published applications</small>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Recent Applications</h3>
                    <p>Your latest application activity</p>
                  </div>
                  <button className="text-button" onClick={() => setActivePage('My Applications')}>
                    View all →
                  </button>
                </div>

                <div className="empty-state">
                  <div className="empty-icon">📱</div>
                  <h3>No applications yet</h3>
                  <p>Your submitted applications will appear here.</p>
                  <button className="primary-button" onClick={() => setActivePage('My Applications')}>
                    View My Applications
                  </button>
                </div>
              </div>

              <div className="content-card quick-card">
                <h3>Quick Actions</h3>
                <p>Manage your developer account.</p>

                <button className="quick-action" onClick={() => setActivePage('Developer Profile')}>
                  <span className="quick-icon">♙</span>
                  <span><strong>Edit Profile</strong><small>Update your information</small></span>
                  <span className="arrow">→</span>
                </button>

                <button className="quick-action" onClick={() => setActivePage('My Applications')}>
                  <span className="quick-icon">▣</span>
                  <span><strong>My Applications</strong><small>View your applications</small></span>
                  <span className="arrow">→</span>
                </button>

                <button className="quick-action" onClick={() => setActivePage('Submission History')}>
                  <span className="quick-icon">◷</span>
                  <span><strong>Submission History</strong><small>Track submission activity</small></span>
                  <span className="arrow">→</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {activePage === 'My Applications' && (
          <section className="page-content">
            <div className="section-heading">
              <div>
                <h2>My Applications</h2>
                <p>View and manage your mini-app submissions.</p>
              </div>
            </div>
            <div className="content-card">
              <div className="empty-state">
                <div className="empty-icon">📱</div>
                <h3>No applications found</h3>
                <p>Your applications will be displayed here once submitted.</p>
              </div>
            </div>
          </section>
        )}

        {activePage === 'Developer Profile' && (
  <DeveloperProfilePage />
)}

        {activePage === 'Submission History' && (
          <section className="page-content">
            <div className="section-heading">
              <div>
                <h2>Submission History</h2>
                <p>Track your application submission activities.</p>
              </div>
            </div>
            <div className="content-card">
              <div className="empty-state">
                <div className="empty-icon">◷</div>
                <h3>No submission history</h3>
                <p>Your submission activities will appear here.</p>
              </div>
            </div>
          </section>
        )}

        <footer className="footer">
          © 2026 Blend-Ah Developer Portal. All rights reserved.
        </footer>
      </main>
    </div>
  )
}

export default App
