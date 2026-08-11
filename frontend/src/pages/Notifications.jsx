import { useEffect, useState } from 'react'
import { getNotifications, markAsRead } from '../services/notificationService.js'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const data = await getNotifications()
      setNotifications(data || [])
    } catch (err) {
      console.warn('Could not load notifications:', err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Initial fetch
    load()

    // --- Live Stream Setup (SSE Example) ---
    // Replace URL with your backend SSE/WebSocket endpoint (e.g., '/api/notifications/stream')
    const eventSource = new EventSource('/api/notifications/stream')

    eventSource.onmessage = (event) => {
      try {
        const newAlert = JSON.parse(event.data)
        setNotifications((prev) => [newAlert, ...prev])
      } catch (err) {
        console.error('Error parsing live notification stream:', err)
      }
    }

    eventSource.onerror = () => {
      // Fallback polling every 10 seconds if real-time stream disconnects
      console.warn('Live stream disconnected. Falling back to polling.')
    }

    const interval = setInterval(load, 10000)

    return () => {
      eventSource.close()
      clearInterval(interval)
    }
  }, [])

  const handleRead = async (id) => {
    // Optimistic UI update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id || n._id === id ? { ...n, read: true } : n))
    )
    try {
      await markAsRead(id)
    } catch (err) {
      console.error('Failed to mark notification as read:', err)
      load() // Rollback on error
    }
  }

  // Categorize alerts based on updated requirements
  const getCategoryStyle = (item) => {
    const text = (
      item.category ||
      item.type ||
      item.title ||
      item.message ||
      ''
    ).toLowerCase()

    // 1. Emergency Blood Shortage Alerts
    if (
      text.includes('shortage') ||
      text.includes('critical') ||
      text.includes('emergency') ||
      text.includes('urgent blood') ||
      text.includes('depleted')
    ) {
      return {
        bg: '#fef2f2',
        border: '#ef4444',
        tagBg: '#fee2e2',
        tagText: '#dc2626',
        label: 'EMERGENCY SHORTAGE',
      }
    }

    // 2. New Blood Request Notifications
    if (
      text.includes('request') ||
      text.includes('requested') ||
      text.includes('new order') ||
      text.includes('blood needed')
    ) {
      return {
        bg: '#f0fdf4',
        border: '#16a34a',
        tagBg: '#dcfce7',
        tagText: '#15803d',
        label: 'NEW BLOOD REQUEST',
      }
    }

    // 3. Inventory Update Notifications
    if (
      text.includes('inventory') ||
      text.includes('stock') ||
      text.includes('units added') ||
      text.includes('replenished') ||
      text.includes('restocked')
    ) {
      return {
        bg: '#fffbeb',
        border: '#f59e0b',
        tagBg: '#fef3c7',
        tagText: '#b45309',
        label: 'INVENTORY UPDATE',
      }
    }

    // 4. System Announcements
    if (
      text.includes('system') ||
      text.includes('announcement') ||
      text.includes('maintenance') ||
      text.includes('update') ||
      text.includes('notice')
    ) {
      return {
        bg: '#f0f9ff',
        border: '#0284c7',
        tagBg: '#e0f2fe',
        tagText: '#0369a1',
        label: 'SYSTEM ANNOUNCEMENT',
      }
    }

    // Default Fallback Alert
    return {
      bg: '#f8fafc',
      border: '#64748b',
      tagBg: '#f1f5f9',
      tagText: '#475569',
      label: 'GENERAL ALERT',
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '700', color: '#0f172a' }}>
          Live Notifications
        </h2>
        {unreadCount > 0 && (
          <span
            style={{
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              fontSize: '12px',
              fontWeight: '700',
              padding: '4px 12px',
              borderRadius: '20px',
              border: '1px solid #fecaca',
            }}
          >
            {unreadCount} Unread Alert{unreadCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div
        className="card"
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(0,0,0,0.05)',
        }}
      >
        {loading ? (
          <p style={{ color: '#64748b', textAlign: 'center', padding: '20px 0' }}>
            Loading live notifications...
          </p>
        ) : notifications.length === 0 ? (
          <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px 0' }}>
            No active notifications.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', margin: 0, padding: 0 }}>
            {notifications.map((n) => {
              const id = n.id ?? n._id
              const isUnread = !n.read
              const catStyle = getCategoryStyle(n)

              return (
                <li
                  key={id}
                  style={{
                    display: 'flex',
                    justify: 'space-between',
                    alignItems: 'center',
                    padding: '14px 16px',
                    borderRadius: '10px',
                    background: isUnread ? catStyle.bg : '#f8fafc',
                    borderLeft: `5px solid ${isUnread ? catStyle.border : '#cbd5e1'}`,
                    borderTop: '1px solid #f1f5f9',
                    borderRight: '1px solid #f1f5f9',
                    borderBottom: '1px solid #f1f5f9',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: '800',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: catStyle.tagBg,
                          color: catStyle.tagText,
                          letterSpacing: '0.05em',
                        }}
                      >
                        {catStyle.label}
                      </span>
                      {n.time || n.created_at ? (
                        <small style={{ color: '#94a3b8', fontSize: '11px' }}>
                          {n.time || n.created_at}
                        </small>
                      ) : null}
                    </div>
                    <span
                      style={{
                        fontSize: '14px',
                        fontWeight: isUnread ? '600' : '400',
                        color: isUnread ? '#0f172a' : '#64748b',
                      }}
                    >
                      {n.title || n.message}
                    </span>
                  </div>

                  {isUnread && (
                    <button
                      className="btn"
                      onClick={() => handleRead(id)}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #cbd5e1',
                        color: '#334155',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Mark as read
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}