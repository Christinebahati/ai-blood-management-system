import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

// Simple SVG Icon Components
const Icons = {
  Dashboard: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
  ),
  Donors: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Inventory: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  Requests: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  Forecast: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Notifications: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  Reports: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  DropLogo: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
    </svg>
  )
};

const links = [
  { to: '/', label: 'Dashboard', Icon: Icons.Dashboard, end: true },
  { to: '/donors', label: 'Donors', Icon: Icons.Donors },
  { to: '/inventory', label: 'Inventory', Icon: Icons.Inventory },
  { to: '/requests', label: 'Requests', Icon: Icons.Requests },
  { to: '/forecast', label: 'Forecast', Icon: Icons.Forecast },
  { to: '/notifications', label: 'Notifications', Icon: Icons.Notifications },
  { to: '/reports', label: 'Reports', Icon: Icons.Reports },
];

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* TOGGLE BUTTON */}
      <button
        onClick={toggleSidebar}
        aria-label="Toggle Sidebar"
        style={{
          position: 'fixed',
          top: 16,
          left: 16,
          zIndex: 1100,
          background: '#450a0a',
          color: '#ffffff',
          border: '1px solid #7f1d1d',
          borderRadius: 8,
          width: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: 18,
          boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
        }}
      >
        {isOpen ? '✕' : '☰'}
      </button>

      {/* MOBILE BACKDROP OVERLAY */}
      {isOpen && (
        <div
          onClick={toggleSidebar}
          style={styles.backdrop}
        />
      )}

      {/* SLIDING SIDEBAR */}
      <aside
        style={{
          ...styles.sidebar,
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}
      >
        {/* BRAND HEADER */}
        <div style={styles.brandContainer}>
          <div style={styles.brandLogo}>
            <Icons.DropLogo />
          </div>
          <div>
            <div style={styles.brandTitle}>Blood Management</div>
          </div>
        </div>

        {/* NAVIGATION MENU */}
        <nav style={styles.navMenu}>
          {links.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              style={({ isActive }) => ({
                ...styles.navLink,
                ...(isActive ? styles.navLinkActive : {}),
              })}
            >
              <span style={styles.iconWrapper}>
                <Icon />
              </span>
              <span style={{ flex: 1 }}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 999,
  },

  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    width: 260,
    backgroundColor: '#450a0a',
    color: '#ffffff',
    padding: '72px 16px 24px 16px',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    borderRight: '1px solid #7f1d1d',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    zIndex: 1000,
    boxShadow: '4px 0 16px rgba(0,0,0,0.2)'
  },

  brandContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 20,
    marginBottom: 16,
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  },

  brandLogo: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#ef4444',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
  },

  brandTitle: {
    fontWeight: 700,
    fontSize: 16,
    color: '#ffffff',
    lineHeight: 1.2,
  },

  navMenu: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    flex: 1,
    overflowY: 'auto'
  },

  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '11px 14px',
    borderRadius: 8,
    textDecoration: 'none',
    color: '#fca5a5',
    fontSize: 14,
    fontWeight: 500,
    transition: 'background-color 0.15s ease, color 0.15s ease',
  },

  navLinkActive: {
    color: '#ffffff',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    fontWeight: 600,
  },

  iconWrapper: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};