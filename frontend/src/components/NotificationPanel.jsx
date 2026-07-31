import React from 'react';

export default function NotificationPanel({ notifications = [], isLoading = false }) {
  // Rely strictly on incoming live notifications
  const items = notifications;

  // Calculate unread count based on boolean flags
  const unreadCount = items.filter((n) => n.read === false || n.isRead === false).length;

  return (
    <div style={styles.cardContainer}>
      {/* HEADER SECTION */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.radarIconBox}>
            <span style={styles.pulseRing} />
            <span style={styles.radarDot} />
          </div>
          <div>
            <h3 style={styles.title}>LIVE NOTIFICATIONS</h3>
            <span style={styles.subtitle}>REAL-TIME EVENT STREAM</span>
          </div>
        </div>

        {unreadCount > 0 && (
          <div style={styles.unreadBadge}>
            <span style={styles.badgePulseDot} />
            <span>{unreadCount} URGENT</span>
          </div>
        )}
      </div>

      {/* DIGITAL FEED ITEM LIST */}
      <div style={styles.feedList}>
        {isLoading ? (
          <div style={styles.emptyState}>
            <span>Loading live event feed...</span>
          </div>
        ) : items.length === 0 ? (
          <div style={styles.emptyState}>
            <span style={{ fontSize: '18px', display: 'block', marginBottom: '6px' }}>✓</span>
            <span>No active notifications. System parameters optimal.</span>
          </div>
        ) : (
          items.map((n, idx) => {
            // Normalize backend payload properties
            const id = n.id ?? n._id ?? `notif-${idx}`;
            const isUnread = n.read === false || n.isRead === false;
            const category = (n.category ?? n.type ?? 'SYSTEM').toUpperCase();
            const title = n.title ?? n.message ?? n.text ?? 'Notification Event';
            const time = n.time ?? n.created_at ?? n.timestamp ?? '';

            return (
              <div
                key={id}
                style={{
                  ...styles.item,
                  ...(isUnread ? styles.itemUnread : styles.itemRead),
                }}
              >
                {/* STATUS INDICATOR BAR */}
                <div
                  style={{
                    ...styles.sideBar,
                    backgroundColor: isUnread ? '#ef4444' : '#334155',
                    boxShadow: isUnread ? '0 0 10px #ef4444' : 'none',
                  }}
                />

                <div style={styles.itemBody}>
                  {/* META HEADER */}
                  <div style={styles.itemMeta}>
                    <span
                      style={{
                        ...styles.categoryTag,
                        color: isUnread ? '#f87171' : '#94a3b8',
                      }}
                    >
                      {category}
                    </span>
                    {time && <span style={styles.timeTag}>{time}</span>}
                  </div>

                  {/* TITLE & DETAILS */}
                  <div style={styles.itemTitleRow}>
                    <span style={isUnread ? styles.titleUnread : styles.titleRead}>
                      {title}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const styles = {
  cardContainer: {
    backgroundColor: '#0f172a', // Dark Obsidian surface
    borderRadius: '16px',
    padding: '20px 24px',
    border: '1px solid #1e293b',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#ffffff',
    position: 'relative',
    overflow: 'hidden',
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justify: 'space-between',
    marginBottom: '20px',
    paddingBottom: '14px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
  },

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },

  radarIconBox: {
    position: 'relative',
    width: '28px',
    height: '28px',
    borderRadius: '8px',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justify: 'center',
    border: '1px solid rgba(239, 68, 68, 0.3)',
  },

  pulseRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: '8px',
    border: '1px solid #ef4444',
    opacity: 0.5,
  },

  radarDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#ef4444',
    boxShadow: '0 0 10px #ef4444',
  },

  title: {
    margin: 0,
    fontSize: '14px',
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: '1px',
    lineHeight: 1.2,
  },

  subtitle: {
    fontSize: '9px',
    fontWeight: '700',
    color: '#f87171',
    letterSpacing: '1.5px',
  },

  unreadBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    color: '#fca5a5',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    fontSize: '10px',
    fontWeight: '700',
    padding: '4px 10px',
    borderRadius: '20px',
    letterSpacing: '1px',
  },

  badgePulseDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#ef4444',
    boxShadow: '0 0 6px #ef4444',
  },

  feedList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },

  emptyState: {
    padding: '32px 16px',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '13px',
    backgroundColor: 'rgba(30, 41, 59, 0.4)',
    borderRadius: '10px',
    border: '1px dashed #334155',
  },

  item: {
    display: 'flex',
    alignItems: 'stretch',
    borderRadius: '10px',
    overflow: 'hidden',
    transition: 'all 0.2s ease',
    border: '1px solid transparent',
  },

  itemUnread: {
    backgroundColor: 'rgba(69, 10, 10, 0.4)', // Dark crimson tint
    borderColor: 'rgba(239, 68, 68, 0.3)',
    backdropFilter: 'blur(10px)',
  },

  itemRead: {
    backgroundColor: '#1e293b',
    borderColor: '#334155',
  },

  sideBar: {
    width: '4px',
    borderRadius: '4px 0 0 4px',
  },

  itemBody: {
    padding: '10px 14px',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  itemMeta: {
    display: 'flex',
    alignItems: 'center',
    justify: 'space-between',
  },

  categoryTag: {
    fontSize: '9px',
    fontWeight: '800',
    letterSpacing: '1px',
  },

  timeTag: {
    fontSize: '10px',
    color: '#64748b',
    fontWeight: '500',
  },

  itemTitleRow: {
    display: 'flex',
    alignItems: 'center',
  },

  titleUnread: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#ffffff',
  },

  titleRead: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#94a3b8',
  },
};