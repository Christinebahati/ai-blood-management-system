import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// Import real-time subscription functions
import { 
  subscribeToInventory, 
  subscribeToDonors, 
  subscribeToRequests 
} from '../services/inventoryService.js';

// Import notification service
import { createNotification } from '../services/notificationService';

import DashboardCards from '../components/DashboardCards.jsx';
import BloodInventoryChart from '../components/BloodInventoryChart.jsx';
import NotificationPanel from '../components/NotificationPanel.jsx';

function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalDonors: 0,
    unitsInStock: 0,
    pendingRequests: 0,
    criticalShortages: 0,
  });

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Track stream readiness to prevent KPI flash/flicker
  const streamsLoaded = useRef({ inventory: false, donors: false, requests: false });

  // Single-run effect to log dynamic test notifications
  useEffect(() => {
    createNotification({
      title: 'System Started',
      message: 'Testing Firebase Notifications',
      type: 'info',
    });
  }, []);

  useEffect(() => {
    let rawInventory = [];
    let rawDonors = [];
    let rawRequests = [];

    setLoading(true);
    setError(null);

    const checkAndCompleteLoading = () => {
      if (
        streamsLoaded.current.inventory && 
        streamsLoaded.current.donors && 
        streamsLoaded.current.requests
      ) {
        setLoading(false);
      }
    };

    // Helper to process raw Firestore arrays into state
    const updateDashboardState = (invData, donorData, reqData) => {
      const safeInv = Array.isArray(invData) ? invData : [];
      const safeDonors = Array.isArray(donorData) ? donorData : [];
      const safeReqs = Array.isArray(reqData) ? reqData : [];

      // 1. Calculate KPIs from real live records
      const totalUnits = safeInv.reduce(
        (sum, item) => sum + Number(item.units || item.amount || 0),
        0
      );

      const criticals = safeInv.filter(
        (item) => Number(item.units || item.amount || 0) < 10
      ).length;

      const pendingReqs = safeReqs.filter(
        (req) => req.status?.toLowerCase() === 'pending'
      ).length;

      // 2. Format Inventory records for rendering
      const formattedInventory = safeInv.map((item) => {
        let formattedTime = 'Recent';

        if (item.updatedAt?.toDate) {
          formattedTime = item.updatedAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (item.updatedAt) {
          formattedTime = new Date(item.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }

        return {
          id: item.id,
          type: item.bloodType || item.type || item.group || 'N/A',
          units: Number(item.units || item.amount || 0),
          location: item.location || item.facility || 'Central Vault',
          lastUpdated: formattedTime,
        };
      });

      setInventory(formattedInventory);
      setStats({
        totalDonors: safeDonors.length,
        unitsInStock: totalUnits,
        pendingRequests: pendingReqs,
        criticalShortages: criticals,
      });

      checkAndCompleteLoading();
    };

    // Subscribe to Firestore Real-Time Changes
    const unsubInventory = subscribeToInventory(
      (data) => {
        rawInventory = data;
        streamsLoaded.current.inventory = true;
        updateDashboardState(rawInventory, rawDonors, rawRequests);
      },
      (err) => {
        console.error('Inventory Sync Error:', err);
        setError('Real-time connection error on inventory collection.');
        setLoading(false);
      }
    );

    const unsubDonors = subscribeToDonors(
      (data) => {
        rawDonors = data;
        streamsLoaded.current.donors = true;
        updateDashboardState(rawInventory, rawDonors, rawRequests);
      },
      (err) => {
        console.error('Donors Sync Error:', err);
        streamsLoaded.current.donors = true;
        checkAndCompleteLoading();
      }
    );

    const unsubRequests = subscribeToRequests(
      (data) => {
        rawRequests = data;
        streamsLoaded.current.requests = true;
        updateDashboardState(rawInventory, rawDonors, rawRequests);
      },
      (err) => {
        console.error('Requests Sync Error:', err);
        streamsLoaded.current.requests = true;
        checkAndCompleteLoading();
      }
    );

    // Cleanup active Firestore listeners on unmount
    return () => {
      unsubInventory();
      unsubDonors();
      unsubRequests();
    };
  }, []);

  const getStatusBadge = (units) => {
    if (units < 10) {
      return { label: 'Critical Shortage', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' };
    }
    if (units < 25) {
      return { label: 'Low Reserve', color: '#d97706', bg: '#fffbeb', border: '#fde68a' };
    }
    return { label: 'Optimal Stock', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' };
  };

  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <style>
          {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
        </style>
        <div style={styles.spinner} />
        <p style={{ color: '#64748b', marginTop: '16px', fontWeight: '500', fontSize: '14px' }}>
          Connecting to live database stream...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.errorBox}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#dc2626' }}>
            Live Stream Issue
          </h3>
          <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: '#7f1d1d' }}>{error}</p>
          <button style={styles.primaryBtn} onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.pageWrapper}>
      {/* HEADER SECTION */}
      <div style={styles.headerRow}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span style={styles.iconChip}>
              <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <h1 style={styles.pageTitle}>Blood dashboard Intelligence</h1>
            <span style={styles.liveIndicator}>● Live Sync</span>
          </div>
          <p style={styles.pageSubtitle}>
            Real-time donor tracking, facility stock levels, and emergency distribution metrics.
          </p>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div style={styles.cardContainer}>
        <div style={styles.actionsBar}>
          {[
            { label: 'Register Donor', path: '/donors', primary: true },
            { label: 'Inventory Control', path: '/inventory' },
            { label: 'Blood Requests', path: '/requests' },
            { label: 'Schedule Donation', path: '/booking' },
            { label: 'AI Demand Forecast', path: '/forecast' },
            { label: 'System Reports', path: '/reports' },
          ].map((action) => (
            <button
              key={action.path}
              style={{
                ...styles.actionBtn,
                ...(action.primary ? styles.actionBtnPrimary : {}),
              }}
              onClick={() => navigate(action.path)}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* STATISTICS CARDS */}
      <div style={{ marginBottom: '24px' }}>
        <DashboardCards stats={stats} />
      </div>

      {/* CHARTS GRID */}
      <div style={styles.gridTwoColumns}>
        <div style={styles.cardContainer}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Live Inventory Distribution</h3>
            <span style={styles.cardMeta}>Current verified units from backend database</span>
          </div>
          <BloodInventoryChart data={inventory} />
        </div>

        <div style={styles.cardContainer}>
          <NotificationPanel />
        </div>
      </div>

  

      {/* INVENTORY TABLE */}
      <div style={{ ...styles.cardContainer, marginTop: '24px' }}>
        <div style={styles.tableHeaderRow}>
          <div>
            <h3 style={styles.cardTitle}>Stock Overview</h3>
            <p style={styles.cardMeta}>Verified database records from all active facilities</p>
          </div>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <th style={styles.th}>Blood Type</th>
                <th style={styles.th}>Available Units</th>
                <th style={styles.th}>Facility / Vault</th>
                <th style={styles.th}>Last Synced</th>
                <th style={styles.th}>Supply Level</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item, index) => {
                const status = getStatusBadge(item.units);
                return (
                  <tr key={item.id || index} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.bloodBadge}>{item.type}</div>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.unitCount}>{item.units}</span>
                      <span style={styles.unitLabel}> Units</span>
                    </td>
                    <td style={{ ...styles.td, color: '#64748b' }}>{item.location}</td>
                    <td style={{ ...styles.td, color: '#94a3b8', fontSize: '13px' }}>{item.lastUpdated}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          color: status.color,
                          backgroundColor: status.bg,
                          borderColor: status.border,
                        }}
                      >
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {inventory.length === 0 && (
                <tr>
                  <td colSpan="5" style={styles.emptyTd}>
                    Service connected successfully, but no inventory records were found in Firestore.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  pageWrapper: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '32px 24px',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    color: '#1e293b',
  },

  centerContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '80px 24px',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },

  spinner: {
    width: '36px',
    height: '36px',
    border: '3px solid #fecaca',
    borderTop: '3px solid #dc2626',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },

  errorBox: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    padding: '24px 32px',
    borderRadius: '16px',
    textAlign: 'center',
    maxWidth: '460px',
  },

  primaryBtn: {
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '10px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },

  headerRow: {
    marginBottom: '28px',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '20px',
  },

  iconChip: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    padding: '8px',
    borderRadius: '10px',
    display: 'inline-flex',
  },

  pageTitle: {
    fontSize: '26px',
    fontWeight: '700',
    margin: 0,
    color: '#0f172a',
  },

  liveIndicator: {
    backgroundColor: '#f0fdf4',
    color: '#16a34a',
    border: '1px solid #bbf7d0',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },

  pageSubtitle: {
    color: '#64748b',
    fontSize: '14px',
    margin: '6px 0 0 0',
  },

  actionsBar: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },

  actionBtn: {
    backgroundColor: '#f8fafc',
    color: '#475569',
    border: '1px solid #cbd5e1',
    padding: '10px 16px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },

  actionBtnPrimary: {
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
  },

  gridTwoColumns: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px',
  },

  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
    padding: '24px',
  },

  cardHeader: {
    marginBottom: '20px',
  },

  cardTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#0f172a',
    margin: '0 0 4px 0',
  },

  cardMeta: {
    fontSize: '13px',
    color: '#64748b',
    margin: 0,
  },

  tableHeaderRow: {
    marginBottom: '20px',
  },

  tableWrapper: {
    overflowX: 'auto',
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '13px',
  },

  th: {
    padding: '10px 8px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#64748b',
    letterSpacing: '0.05em',
  },

  tr: {
    borderBottom: '1px solid #f1f5f9',
  },

  td: {
    padding: '12px 8px',
    fontSize: '14px',
    color: '#334155',
  },

  bloodBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    backgroundColor: '#fee2e2',
    border: '1px solid #fecaca',
    color: '#dc2626',
    fontWeight: '700',
    fontSize: '14px',
  },

  unitCount: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#0f172a',
  },

  unitLabel: {
    fontSize: '12px',
    color: '#64748b',
  },

  badge: {
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '700',
    border: '1px solid',
  },

  emptyTd: {
    padding: '32px',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '14px',
  },
};

export default Dashboard;