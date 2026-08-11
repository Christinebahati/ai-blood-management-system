import { useEffect, useState, useCallback, useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from 'recharts'
import { getInventory } from '../services/inventoryService.js'
import { getRequests } from '../services/requestService.js'
import { getDonors } from '../services/donorService.js'

// Helper to extract date from any potential field name
const getItemDate = (item) => {
  return item?.createdAt || item?.date || item?.created_at || item?.timestamp || item?.entryDate || item?.updatedAt || null
}

export default function Reports() {
  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [timeRange, setTimeRange] = useState('weekly') // 'daily' | 'weekly' | 'monthly' | 'all'
  const [rawDetails, setRawDetails] = useState({ donors: [], stock: [], requests: [] })
  const [activeTab, setActiveTab] = useState('overview')

  // LIVE DATA FETCHING LOGIC
  const fetchLiveData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true)
      else setIsRefreshing(true)

      const [donorsData, stockData, requestsData] = await Promise.all([
        getDonors(),
        getInventory(),
        getRequests(),
      ])

      const donors = Array.isArray(donorsData) ? donorsData : donorsData?.data || []
      const stock = Array.isArray(stockData) ? stockData : stockData?.data || []
      const requests = Array.isArray(requestsData) ? requestsData : requestsData?.data || []

      setRawDetails({ donors, stock, requests })
      setLastUpdated(new Date().toLocaleTimeString())
    } catch (err) {
      console.warn('Could not fetch live report data:', err.message)
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  // AUTO-POLL BACKEND EVERY 10 SECONDS
  useEffect(() => {
    fetchLiveData(false)

    const interval = setInterval(() => {
      fetchLiveData(true)
    }, 10000)

    return () => clearInterval(interval)
  }, [fetchLiveData])

  // TIME-RANGE FILTERING & REPORT TREND AGGREGATION LOGIC
  const filteredData = useMemo(() => {
    const now = new Date()

    const isWithinRange = (dateInput) => {
      if (timeRange === 'all') return true
      if (!dateInput) return true

      const itemDate = new Date(dateInput)
      if (isNaN(itemDate.getTime())) return true

      const diffInTime = now.getTime() - itemDate.getTime()
      const diffInDays = diffInTime / (1000 * 3600 * 24)

      if (timeRange === 'daily') return diffInDays <= 1
      if (timeRange === 'weekly') return diffInDays <= 7
      if (timeRange === 'monthly') return diffInDays <= 30

      return true
    }

    const filteredStock = rawDetails.stock.filter((s) => isWithinRange(getItemDate(s)))
    const filteredRequests = rawDetails.requests.filter((r) => isWithinRange(getItemDate(r)))
    const filteredDonors = rawDetails.donors.filter((d) => isWithinRange(getItemDate(d)))

    const pendingCount = filteredRequests.filter((r) => (r.status || 'pending').toLowerCase() === 'pending').length
    const approvedCount = filteredRequests.filter((r) => (r.status || '').toLowerCase() === 'approved').length
    const rejectedCount = filteredRequests.filter((r) => (r.status || '').toLowerCase() === 'rejected').length
    const totalUnits = filteredStock.reduce((sum, s) => sum + Number(s.units || s.quantity || 0), 0)

    // ALWAYS FORMAT X-AXIS KEYS BY DAY
    const getDayKey = (dateInput) => {
      if (!dateInput) return 'Unspecified Date'

      const formattedInput = typeof dateInput === 'string' ? dateInput.replace(/\//g, '-') : dateInput
      const d = new Date(formattedInput)

      if (isNaN(d.getTime())) return 'Unspecified Date'

      // Display Day Name for Daily/Weekly views (e.g. "Mon", "Tue"), or Month+Day for Monthly/All views (e.g. "Aug 11")
      if (timeRange === 'daily' || timeRange === 'weekly') {
        return d.toLocaleDateString('en-US', { weekday: 'short' })
      } else {
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }
    }

    // BUILD REPORT TREND AGGREGATION BY DAY
    const reportTrendMap = {}

    filteredRequests.forEach((req) => {
      const key = getDayKey(getItemDate(req))
      if (!reportTrendMap[key]) reportTrendMap[key] = { name: key, requests: 0, stockAdded: 0 }
      reportTrendMap[key].requests += 1
    })

    filteredStock.forEach((item) => {
      const key = getDayKey(getItemDate(item))
      if (!reportTrendMap[key]) reportTrendMap[key] = { name: key, requests: 0, stockAdded: 0 }
      reportTrendMap[key].stockAdded += Number(item.units || item.quantity || 1)
    })

    const reportTrendData = Object.values(reportTrendMap)

    return {
      donors: filteredDonors,
      stock: filteredStock,
      requests: filteredRequests,
      summary: {
        totalDonors: filteredDonors.length,
        totalUnits,
        totalRequests: filteredRequests.length,
        pendingRequests: pendingCount,
        approvedRequests: approvedCount,
        rejectedRequests: rejectedCount,
        requestStatusData: [
          { name: 'Approved Requests', value: approvedCount, color: '#16a34a' },
          { name: 'Pending Requests', value: pendingCount, color: '#eab308' },
          { name: 'Rejected Requests', value: rejectedCount, color: '#dc2626' },
        ],
        reportTrendData,
      },
    }
  }, [rawDetails, timeRange])

  // EXPORT CSV
  const downloadReportCSV = () => {
    const { summary, requests } = filteredData
    if (!summary) return

    const summaryRows = [
      ['Report Period', timeRange.toUpperCase()],
      ['Metric', 'Value'],
      ['Donors Registered', summary.totalDonors],
      ['Blood Units Added', summary.totalUnits],
      ['Total Requests', summary.totalRequests],
      ['Pending Requests', summary.pendingRequests],
      ['Approved Requests', summary.approvedRequests],
      ['Rejected Requests', summary.rejectedRequests],
      [],
    ]

    const requestHeaders = ['Hospital/Requester', 'Blood Type', 'Units', 'Urgency', 'Status', 'Date Created']
    const requestRows = requests.map((r) => [
      `"${r.hospital || r.hospitalName || 'N/A'}"`,
      `"${r.bloodType || r.group || ''}"`,
      r.units || 0,
      `"${r.urgency || ''}"`,
      `"${r.status || 'pending'}"`,
      `"${getItemDate(r) || ''}"`,
    ])

    const csvContent = [
      `=== SYSTEM SUMMARY REPORT (${timeRange.toUpperCase()} - Generated ${lastUpdated}) ===`,
      ...summaryRows.map((e) => e.join(',')),
      '=== DETAILED REQUESTS ===',
      requestHeaders.join(','),
      ...requestRows.map((e) => e.join(',')),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.setAttribute('href', url)
    link.setAttribute('download', `${timeRange}_report_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handlePrintPDF = () => {
    window.print()
  }

  const { summary, requests } = filteredData

  return (
    <div style={{ padding: '8px', color: '#1e293b', fontFamily: 'system-ui, sans-serif' }}>
      {/* HEADER & CONTROLS SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0, color: '#0f172a' }}>System Analytics</h2>
            
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '4px 10px',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: '600',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#16a34a',
                  boxShadow: '0 0 0 2px rgba(22, 163, 74, 0.2)',
                }}
              />
              Live Sync
            </span>
          </div>

          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '13px' }}>
            Auto-refreshing every 10s {lastUpdated && `• Last sync at ${lastUpdated}`}
          </p>
        </div>

        {/* TIME RANGE SELECTOR & ACTIONS */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', backgroundColor: '#f1f5f9', padding: '3px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
            {['daily', 'weekly', 'monthly', 'all'].map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setTimeRange(range)}
                style={{
                  padding: '6px 14px',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  backgroundColor: timeRange === range ? '#ffffff' : 'transparent',
                  color: timeRange === range ? '#2563eb' : '#64748b',
                  boxShadow: timeRange === range ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {range === 'all' ? 'All Time' : range}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchLiveData(true)}
            disabled={isRefreshing || loading}
            style={{
              background: '#f1f5f9',
              color: '#334155',
              border: '1px solid #cbd5e1',
              padding: '8px 12px',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px',
            }}
          >
            {isRefreshing ? 'Syncing...' : 'Refresh'}
          </button>

          <button
            type="button"
            onClick={downloadReportCSV}
            disabled={loading}
            style={{
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              fontSize: '12px',
            }}
          >
            Export CSV
          </button>

          <button
            type="button"
            onClick={handlePrintPDF}
            disabled={loading}
            style={{
              background: '#0f172a',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              fontSize: '12px',
            }}
          >
            Print PDF
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#64748b', backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
          Loading live system data...
        </div>
      ) : (
        <>
          {/* KPI METRIC CARDS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
            <MetricCard title="Registered Donors" value={summary.totalDonors} subtitle={`${timeRange.toUpperCase()} Registrations`} color="#2563eb" />
            <MetricCard title="Blood Units Added" value={summary.totalUnits} subtitle={`${timeRange.toUpperCase()} Volume`} color="#059669" />
            <MetricCard title="Total Requests" value={summary.totalRequests} subtitle={`${timeRange.toUpperCase()} Inquiries`} color="#6366f1" />
            <MetricCard title="Pending Requests" value={summary.pendingRequests} subtitle="Action Required" color="#d97706" />
            <MetricCard title="Approved Requests" value={summary.approvedRequests} subtitle="Fulfilled" color="#16a34a" />
            <MetricCard title="Rejected Requests" value={summary.rejectedRequests} subtitle="Declined" color="#dc2626" />
          </div>

          {/* VISUAL CHARTS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 20, marginBottom: 24 }}>
            {/* DAILY REPORT ACTIVITY BAR CHART */}
            <div style={{ backgroundColor: '#fff', padding: 20, borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 16px 0', color: '#0f172a' }}>
                Daily Activity Trend ({timeRange.toUpperCase()})
              </h3>
              <div style={{ width: '100%', height: 260 }}>
                {summary.reportTrendData.length === 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
                    No activity found for this period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.reportTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                      <Legend verticalAlign="top" height={36} />
                      <Bar name="Requests Made" dataKey="requests" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                      <Bar name="Stock Added (Units)" dataKey="stockAdded" fill="#059669" radius={[4, 4, 0, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* REPORT BREAKDOWN PIE CHART */}
            <div style={{ backgroundColor: '#fff', padding: 20, borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 16px 0', color: '#0f172a' }}>
                Request Report Status ({timeRange.toUpperCase()})
              </h3>
              <div style={{ width: '100%', height: 260 }}>
                {summary.totalRequests === 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
                    No report entries recorded for this period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summary.requestStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {summary.requestStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* TABBED DETAILS TABLE */}
          <div style={{ backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                style={{
                  padding: '12px 20px',
                  border: 'none',
                  background: 'none',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  color: activeTab === 'overview' ? '#2563eb' : '#64748b',
                  borderBottom: activeTab === 'overview' ? '2px solid #2563eb' : 'none',
                }}
              >
                Summary Breakdown ({timeRange.toUpperCase()})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('requests')}
                style={{
                  padding: '12px 20px',
                  border: 'none',
                  background: 'none',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  color: activeTab === 'requests' ? '#2563eb' : '#64748b',
                  borderBottom: activeTab === 'requests' ? '2px solid #2563eb' : 'none',
                }}
              >
                Requests Stream ({requests.length})
              </button>
            </div>

            <div style={{ padding: 20 }}>
              {activeTab === 'overview' ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <tbody>
                    <TableRow label="Donors Registered" value={summary.totalDonors} />
                    <TableRow label="Total Blood Units Added" value={summary.totalUnits} />
                    <TableRow label="Requests Received" value={summary.totalRequests} />
                    <TableRow label="Pending Requests" value={summary.pendingRequests} badgeColor="#fef3c7" textColor="#d97706" />
                    <TableRow label="Approved Requests" value={summary.approvedRequests} badgeColor="#dcfce7" textColor="#15803d" />
                    <TableRow label="Rejected Requests" value={summary.rejectedRequests} badgeColor="#fee2e2" textColor="#b91c1c" />
                  </tbody>
                </table>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px' }}>Requester</th>
                        <th style={{ padding: '10px' }}>Blood Group</th>
                        <th style={{ padding: '10px' }}>Units</th>
                        <th style={{ padding: '10px' }}>Urgency</th>
                        <th style={{ padding: '10px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                            No requests recorded for this period.
                          </td>
                        </tr>
                      ) : (
                        requests.slice(0, 10).map((r, idx) => (
                          <tr key={r._id || r.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '10px', fontWeight: 500 }}>{r.hospital || r.hospitalName || 'General Requester'}</td>
                            <td style={{ padding: '10px' }}>{r.bloodType || r.group || 'N/A'}</td>
                            <td style={{ padding: '10px' }}>{r.units || 0}</td>
                            <td style={{ padding: '10px', textTransform: 'capitalize' }}>{r.urgency || 'Normal'}</td>
                            <td style={{ padding: '10px' }}>
                              <span
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: '12px',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  textTransform: 'capitalize',
                                  backgroundColor:
                                    (r.status || '').toLowerCase() === 'approved'
                                      ? '#dcfce7'
                                      : (r.status || '').toLowerCase() === 'rejected'
                                      ? '#fee2e2'
                                      : '#fef3c7',
                                  color:
                                    (r.status || '').toLowerCase() === 'approved'
                                      ? '#15803d'
                                      : (r.status || '').toLowerCase() === 'rejected'
                                      ? '#b91c1c'
                                      : '#b45309',
                                }}
                              >
                                {r.status || 'Pending'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function MetricCard({ title, value, subtitle, color }) {
  return (
    <div
      style={{
        backgroundColor: '#fff',
        padding: '16px',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        borderLeft: `4px solid ${color}`,
      }}
    >
      <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>{title}</span>
      <div style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: '4px 0' }}>{value}</div>
      <span style={{ fontSize: '11px', color: '#94a3b8' }}>{subtitle}</span>
    </div>
  )
}

function TableRow({ label, value, badgeColor, textColor }) {
  return (
    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
      <td style={{ padding: '12px 8px', fontWeight: 500, color: '#334155' }}>{label}</td>
      <td style={{ padding: '12px 8px', textAlign: 'right' }}>
        {badgeColor ? (
          <span style={{ backgroundColor: badgeColor, color: textColor, padding: '4px 10px', borderRadius: 12, fontWeight: 600, fontSize: '13px' }}>
            {value}
          </span>
        ) : (
          <span style={{ fontWeight: 700, color: '#0f172a' }}>{value}</span>
        )}
      </td>
    </tr>
  )
}