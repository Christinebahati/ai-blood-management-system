import { useEffect, useState } from 'react'

export default function DashboardCards({ stats: initialStats = null }) {
  const [stats, setStats] = useState(initialStats)
  const [loading, setLoading] = useState(!initialStats)
  const [error, setError] = useState(false)

  // Real-time Notification State
  const [notifications, setNotifications] = useState([])
  const [latestAlert, setLatestAlert] = useState(null)

  // Fetch initial live metrics from Flask API backend
  const fetchLiveStats = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5001/api/stats')
      if (!response.ok) throw new Error('Failed to fetch stats')
      const data = await response.json()
      setStats(data)
      setError(false)
    } catch (err) {
      console.error('Error fetching live stats:', err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!initialStats) {
      fetchLiveStats()
      const interval = setInterval(fetchLiveStats, 10000) // Poll live data every 10s
      return () => clearInterval(interval)
    }
  }, [initialStats])

  // Establish SSE connection for live push notifications
  useEffect(() => {
    const eventSource = new EventSource('http://127.0.0.1:5001/api/notifications/stream')

    eventSource.onmessage = (event) => {
      try {
        const newNotification = JSON.parse(event.data)
        
        // Push notification to list
        setNotifications((prev) => [newNotification, ...prev].slice(0, 5))
        
        // Trigger live banner alert
        setLatestAlert(newNotification)

        // If notification contains updated stats, update UI state immediately
        if (newNotification.updatedStats) {
          setStats(newNotification.updatedStats)
        }

        // Auto-dismiss popup alert after 5 seconds
        setTimeout(() => {
          setLatestAlert(null)
        }, 5001)
      } catch (err) {
        console.error('Error parsing notification event:', err)
      }
    }

    eventSource.onerror = (err) => {
      console.error('SSE Stream Connection Error:', err)
      eventSource.close()
    }

    return () => {
      eventSource.close()
    }
  }, [])

  const items = [
    {
      label: 'TOTAL DONORS',
      value: stats?.totalDonors ?? 0,
      glowColor: '#ef4444',
      accentBg: 'rgba(239, 68, 68, 0.12)',
      icon: '🩸',
      trend: '+12% this month',
    },
    {
      label: 'UNITS IN STOCK',
      value: stats?.unitsInStock ?? 0,
      glowColor: '#38bdf8',
      accentBg: 'rgba(56, 189, 248, 0.12)',
      icon: '🧪',
      trend: 'Live inventory',
    },
    {
      label: 'PENDING REQUESTS',
      value: stats?.pendingRequests ?? 0,
      glowColor: '#f59e0b',
      accentBg: 'rgba(245, 158, 11, 0.12)',
      icon: '📋',
      trend: 'Queue active',
    },
    {
      label: 'CRITICAL SHORTAGES',
      value: stats?.criticalShortages ?? 0,
      glowColor: '#f87171',
      accentBg: 'rgba(248, 113, 113, 0.18)',
      icon: '⚠️',
      trend: stats?.criticalShortages > 0 ? 'Action required' : 'Stock optimal',
      isAlert: (stats?.criticalShortages ?? 0) > 0,
    },
  ]

  return (
    <div style={styles.wrapper}>
      {/* LIVE POPUP TOAST ALERT */}
      {latestAlert && (
        <div style={styles.toastAlert}>
          <span style={{ fontSize: '18px' }}>🔔</span>
          <div>
            <strong style={{ display: 'block', fontSize: '13px', color: '#f8fafc' }}>
              {latestAlert.title || 'Live System Update'}
            </strong>
            <span style={{ fontSize: '12px', color: '#cbd5e1' }}>{latestAlert.message}</span>
          </div>
          <button style={styles.closeBtn} onClick={() => setLatestAlert(null)}>
            ✕
          </button>
        </div>
      )}

      {/* CARD GRID */}
      <div style={styles.gridContainer}>
        {items.map((item) => (
          <div
            key={item.label}
            style={{
              ...styles.card,
              ...(item.isAlert ? styles.cardAlert : {}),
            }}
          >
            {/* CARD HEADER */}
            <div style={styles.cardHeader}>
              <div
                style={{
                  ...styles.iconBadge,
                  backgroundColor: item.accentBg,
                  borderColor: `${item.glowColor}40`,
                }}
              >
                <span>{item.icon}</span>
              </div>
              <span style={{ ...styles.categoryLabel, color: item.glowColor }}>
                {item.label}
              </span>
            </div>

            {/* METRIC VALUE */}
            <div style={styles.valueRow}>
              <span style={styles.valueText}>
                {loading ? '--' : item.value.toLocaleString()}
              </span>
            </div>

            {/* CARD FOOTER / SUBTEXT */}
            <div style={styles.cardFooter}>
              <span
                style={{
                  ...styles.trendDot,
                  backgroundColor: item.glowColor,
                  boxShadow: `0 0 6px ${item.glowColor}`,
                }}
              />
              <span style={styles.trendText}>
                {error ? 'Offline Cache' : item.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* RECENT LIVE ACTIVITY FEED */}
      {notifications.length > 0 && (
        <div style={styles.feedContainer}>
          <div style={styles.feedHeader}>
            <span style={styles.livePulse} />
            <h4 style={styles.feedTitle}>Live Notification Stream</h4>
          </div>
          <div style={styles.feedList}>
            {notifications.map((notif, index) => (
              <div key={index} style={styles.feedItem}>
                <span style={styles.feedTime}>{notif.timestamp || 'Just now'}</span>
                <span style={styles.feedText}>{notif.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  wrapper: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    marginBottom: '24px',
  },

  toastAlert: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    backgroundColor: '#1e1b4b',
    border: '1px solid #6366f1',
    borderRadius: '12px',
    padding: '14px 18px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
    zIndex: 9999,
    animation: 'slideIn 0.3s ease-out',
  },

  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '14px',
    marginLeft: 'auto',
  },

  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },

  card: {
    backgroundColor: '#0f172a',
    borderRadius: '16px',
    padding: '20px 22px',
    border: '1px solid #1e293b',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
    display: 'flex',
    flexDirection: 'column',
    justifyInhalt: 'space-between',
    position: 'relative',
    overflow: 'hidden',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
  },

  cardAlert: {
    backgroundColor: 'rgba(69, 10, 10, 0.45)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
    boxShadow: '0 8px 32px 0 rgba(239, 68, 68, 0.15)',
  },

  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '14px',
  },

  iconBadge: {
    width: '32px',
    height: '32px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    border: '1px solid transparent',
  },

  categoryLabel: {
    fontSize: '10px',
    fontWeight: '800',
    letterSpacing: '1.2px',
  },

  valueRow: {
    marginBottom: '12px',
  },

  valueText: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: '-0.5px',
    lineHeight: 1,
  },

  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    paddingTop: '12px',
    borderTop: '1px solid rgba(255, 255, 255, 0.06)',
  },

  trendDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
  },

  trendText: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#94a3b8',
    letterSpacing: '0.3px',
  },

  feedContainer: {
    backgroundColor: '#0f172a',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid #1e293b',
  },

  feedHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
  },

  livePulse: {
    width: '8px',
    height: '8px',
    backgroundColor: '#22c55e',
    borderRadius: '50%',
    boxShadow: '0 0 8px #22c55e',
  },

  feedTitle: {
    margin: 0,
    fontSize: '12px',
    fontWeight: '700',
    color: '#f8fafc',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
  },

  feedList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  feedItem: {
    display: 'flex',
    gap: '12px',
    fontSize: '12px',
    color: '#cbd5e1',
    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
    paddingBottom: '6px',
  },

  feedTime: {
    color: '#64748b',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  },

  feedText: {
    color: '#e2e8f0',
  },
}