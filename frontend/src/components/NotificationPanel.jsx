import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config.js'; 
import { getForecast } from '../services/forecastService.js'; 

export default function NotificationPanel({
  notifications: propNotifications,
  isLoading: propIsLoading,
  bloodType,
  currentStock,
  daysAhead,
}) {
  const [liveNotifications, setLiveNotifications] = useState([]);
  const [liveRequests, setLiveRequests] = useState([]);
  const [forecastAlerts, setForecastAlerts] = useState([]);
  const [loading, setLoading] = useState(propIsLoading ?? true);

  // 1. Live ML forecasting check for predicted shortages
  useEffect(() => {
    if (!bloodType || currentStock === undefined || !daysAhead) return;

    async function evaluateInventoryForecast() {
      try {
        const forecastResult = await getForecast({
          bloodType,
          daysAhead: Number(daysAhead),
          currentStock: Number(currentStock),
        });

        const rawData = Array.isArray(forecastResult)
          ? forecastResult
          : forecastResult?.forecast || forecastResult?.data || forecastResult?.predictions || [];

        const totalPredictedDemand = rawData.reduce((sum, item) => {
          const val = Number(item.predicted ?? item.predictedDemand ?? item.forecast ?? 0);
          return sum + (isNaN(val) ? 0 : val);
        }, 0);

        const shortage = Math.max(totalPredictedDemand - Number(currentStock), 0);
        const generatedAlerts = [];

        if (shortage > 50) {
          generatedAlerts.push({
            id: `forecast-alert-critical-${bloodType}`,
            category: 'EMERGENCY SHORTAGE',
            title: `CRITICAL DEFICIT ALERT: ${bloodType}`,
            message: `Predicted demand (${totalPredictedDemand} units) exceeds stock (${currentStock} units) by ${shortage} units in the next ${daysAhead} days.`,
            createdAt: new Date(),
            read: false,
          });
        } else if (shortage > 20) {
          generatedAlerts.push({
            id: `forecast-alert-warning-${bloodType}`,
            category: 'INVENTORY RISK',
            title: `MODERATE SHORTAGE PREDICTED: ${bloodType}`,
            message: `Predicted shortage of ${shortage} units over the next ${daysAhead} days. Initiate donor outreach.`,
            createdAt: new Date(),
            read: false,
          });
        }

        setForecastAlerts(generatedAlerts);
      } catch (err) {
        console.error('Failed to run notification forecast check:', err);
      }
    }

    evaluateInventoryForecast();
  }, [bloodType, currentStock, daysAhead]);

  // 2. Real-time Firestore stream for blood requests
  useEffect(() => {
    const requestsQuery = query(
      collection(db, 'requests'),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribeRequests = onSnapshot(
      requestsQuery,
      (snapshot) => {
        const reqDocs = snapshot.docs.map((doc) => {
          const data = doc.data();
          const isEmergency = data.urgency === 'EMERGENCY' || data.priority === 'HIGH' || data.isUrgent;
          
          return {
            id: doc.id,
            category: isEmergency ? 'EMERGENCY REQUEST' : 'BLOOD REQUEST',
            title: `Request: ${data.units} Unit(s) of ${data.bloodType}`,
            message: data.hospitalName 
              ? `Hospital: ${data.hospitalName} | Status: ${data.status}` 
              : data.message || 'New blood request received.',
            createdAt: data.createdAt,
            read: data.read ?? false,
            ...data,
          };
        });
        setLiveRequests(reqDocs);
      },
      (error) => {
        console.error('Firestore requests listener error:', error);
      }
    );

    return () => unsubscribeRequests();
  }, []);

  // 3. Real-time Firestore stream for general notifications
  useEffect(() => {
    if (propNotifications && propNotifications.length > 0) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'notifications'),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setLiveNotifications(docs);
        setLoading(false);
      },
      (error) => {
        console.error('Firestore live stream error:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [propNotifications]);

  const rawItems = propNotifications ?? liveNotifications;
  const items = [...forecastAlerts, ...liveRequests, ...rawItems];
  const isLoading = propIsLoading ?? loading;

  const unreadCount = items.filter(
    (n) => n.read === false || n.isRead === false
  ).length;

  const getCategoryStyles = (categoryStr, isUnread) => {
    const cat = categoryStr ? categoryStr.toUpperCase() : '';

    if (cat.includes('EMERGENCY') || cat.includes('CRITICAL') || cat.includes('SHORTAGE')) {
      return {
        barColor: '#ef4444',
        glow: isUnread ? '0 0 10px #ef4444' : 'none',
        textColor: isUnread ? '#f87171' : '#94a3b8',
      };
    }
    if (cat.includes('REQUEST')) {
      return {
        barColor: '#22c55e',
        glow: isUnread ? '0 0 10px #22c55e' : 'none',
        textColor: isUnread ? '#4ade80' : '#94a3b8',
      };
    }
    if (cat.includes('INVENTORY') || cat.includes('STOCK') || cat.includes('RISK')) {
      return {
        barColor: '#f59e0b',
        glow: isUnread ? '0 0 10px #f59e0b' : 'none',
        textColor: isUnread ? '#fbbf24' : '#94a3b8',
      };
    }
    return {
      barColor: isUnread ? '#38bdf8' : '#334155',
      glow: isUnread ? '0 0 10px #38bdf8' : 'none',
      textColor: isUnread ? '#38bdf8' : '#94a3b8',
    };
  };

  const formatTimestamp = (rawTime) => {
    if (!rawTime) return '';
    if (typeof rawTime?.toDate === 'function') {
      return rawTime.toDate().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    if (rawTime instanceof Date) {
      return rawTime.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return String(rawTime);
  };

  return (
    <div style={styles.cardContainer}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.radarIconBox}>
            <span style={styles.pulseRing} />
            <span style={styles.radarDot} />
          </div>
          <div>
            <h3 style={styles.title}>LIVE NOTIFICATIONS</h3>
            <span style={styles.subtitle}>REAL-TIME EVENT & REQUEST STREAM</span>
          </div>
        </div>

        {unreadCount > 0 && (
          <div style={styles.unreadBadge}>
            <span style={styles.badgePulseDot} />
            <span>{unreadCount} URGENT</span>
          </div>
        )}
      </div>

      <div style={styles.feedList}>
        {isLoading ? (
          <div style={styles.emptyState}>
            <span>Loading live event stream...</span>
          </div>
        ) : items.length === 0 ? (
          <div style={styles.emptyState}>
            <span style={{ fontSize: '18px', display: 'block', marginBottom: '6px' }}>✓</span>
            <span>No active notifications or urgent requests. System parameters optimal.</span>
          </div>
        ) : (
          items.map((n, idx) => {
            const id = n.id ?? n._id ?? `notif-${idx}`;
            const isUnread = n.read === false || n.isRead === false;
            const category = (n.category ?? n.type ?? 'SYSTEM').toUpperCase();
            const title = n.title ? `${n.title} - ${n.message}` : n.message ?? n.text ?? '';
            const time = formatTimestamp(n.createdAt ?? n.time ?? n.created_at ?? n.timestamp);

            const catStyle = getCategoryStyles(category, isUnread);

            return (
              <div
                key={id}
                style={{
                  ...styles.item,
                  ...(isUnread ? styles.itemUnread : styles.itemRead),
                }}
              >
                <div
                  style={{
                    ...styles.sideBar,
                    backgroundColor: catStyle.barColor,
                    boxShadow: catStyle.glow,
                  }}
                />

                <div style={styles.itemBody}>
                  <div style={styles.itemMeta}>
                    <span
                      style={{
                        ...styles.categoryTag,
                        color: catStyle.textColor,
                      }}
                    >
                      {category}
                    </span>
                    {time && <span style={styles.timeTag}>{time}</span>}
                  </div>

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
    backgroundColor: '#0f172a',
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
    justifyContent: 'space-between',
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
    justifyContent: 'center',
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
    backgroundColor: 'rgba(69, 10, 10, 0.4)',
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
    justifyContent: 'space-between',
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