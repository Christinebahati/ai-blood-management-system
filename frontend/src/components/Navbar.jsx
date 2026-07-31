import React from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      console.error('Failed to log out:', error)
    }
  }

  const userEmail = currentUser?.email || 'operator@system.ai'
  const userInitial = userEmail.charAt(0).toUpperCase()

  return (
    <header style={styles.navbar}>
      {/* LEFT SECTION (PORTAL TITLE REMOVED) */}
      <div style={styles.leftSection} />

      {/* RIGHT CONTROLS & USER PROFILE */}
      <div style={styles.rightSection}>
        {/* USER PROFILE PILL */}
        <div style={styles.userCard}>
          <div style={styles.avatarRing}>
            <span style={styles.avatarText}>{userInitial}</span>
          </div>
          <span style={styles.userEmailText}>{userEmail}</span>
        </div>

        {/* DIGITAL LOGOUT BUTTON */}
        <button onClick={handleLogout} style={styles.logoutButton}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </header>
  )
}

const styles = {
  navbar: {
    height: '64px',
    backgroundColor: '#0f172a', // Dark Obsidian theme matching sidebar & cards
    borderBottom: '1px solid #1e293b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 28px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
  },

  leftSection: {
    display: 'flex',
    alignItems: 'center',
  },

  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },

  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#1e293b',
    padding: '4px 14px 4px 6px',
    borderRadius: '24px',
    border: '1px solid #334155',
  },

  avatarRing: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #ef4444 0%, #991b1b 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 10px rgba(239, 68, 68, 0.4)',
  },

  avatarText: {
    fontSize: '12px',
    fontWeight: '800',
    color: '#ffffff',
  },

  userEmailText: {
    fontSize: '13px',
    color: '#f8fafc',
    fontWeight: '500',
  },

  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    color: '#fca5a5',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    padding: '7px 14px',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    letterSpacing: '0.5px',
    transition: 'all 0.2s ease',
  },
}