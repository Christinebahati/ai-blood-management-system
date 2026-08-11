import { useState, useEffect } from 'react'
import ForecastChart from '../components/ForecastChart.jsx'
import { getForecast } from '../services/forecastService.js'

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function Forecast() {
  const [bloodType, setBloodType] = useState('O+')
  const [daysAhead, setDaysAhead] = useState(7)
  const [currentStock, setCurrentStock] = useState(100)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Centralized forecast request handler
  const executeForecast = async (type, days, stock) => {
    setLoading(true)
    setError('')

    try {
      const data = await getForecast({
        bloodType: type,
        daysAhead: Number(days),
        currentStock: Number(stock),
      })

      // Spread into a fresh object/array reference so React & Recharts detect state mutation
      if (Array.isArray(data)) {
        setResult([...data])
      } else if (data && typeof data === 'object') {
        setResult({ ...data })
      } else {
        setResult(null)
      }
    } catch (err) {
      setError('Unable to connect to AI Forecast Service.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Run initial forecast on component mount
  useEffect(() => {
    executeForecast(bloodType, daysAhead, currentStock)
  }, [])

  // Form submit handler
  const handleForecast = (e) => {
    if (e) e.preventDefault()
    executeForecast(bloodType, daysAhead, currentStock)
  }

  // Derive forecast array safely across varying backend response keys
  const forecastArray = Array.isArray(result)
    ? result
    : result?.forecast || result?.data || result?.predictions || []

  // Calculate predicted demand total safely from numbers
  const predictedDemand = forecastArray.reduce((sum, item) => {
    const val = Number(item.predicted ?? item.predictedDemand ?? item.forecast ?? item.value ?? 0)
    return sum + (isNaN(val) ? 0 : val)
  }, 0)

  const parsedStock = Number(currentStock) || 0
  const shortage = Math.max(predictedDemand - parsedStock, 0)

  const riskLevel =
    shortage > 50 ? 'HIGH' : shortage > 20 ? 'MEDIUM' : 'LOW'

  const riskColors = {
    HIGH: { bg: '#fef2f2', border: '#fecaca', text: '#dc2626' },
    MEDIUM: { bg: '#fffbeb', border: '#fde68a', text: '#d97706' },
    LOW: { bg: '#f0fdf4', border: '#bbf7d0', text: '#16a34a' },
  }

  const currentRisk = riskColors[riskLevel]

  return (
    <div
      style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '32px 24px',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        color: '#1e293b',
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
      }}
    >
      {/* HEADER */}
      <div
        style={{
          marginBottom: '28px',
          borderBottom: '1px solid #e2e8f0',
          paddingBottom: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              padding: '8px',
              borderRadius: '10px',
              display: 'inline-flex',
            }}
          >
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                clipRule="evenodd"
              />
            </svg>
          </span>
          <h1 style={{ fontSize: '26px', fontWeight: '700', margin: 0, color: '#0f172a' }}>
            Blood Demand Forecasting
          </h1>
        </div>
        <p style={{ color: '#64748b', margin: '6px 0 0 0', fontSize: '14px' }}>
          Predict future blood demand and manage inventory risks using machine learning.
        </p>
      </div>

      {/* FORM */}
      <div
        className="card"
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        }}
      >
        <form
          onSubmit={handleForecast}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            alignItems: 'end',
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', color: '#64748b', marginBottom: '8px', letterSpacing: '0.05em' }}>
              Blood Type
            </label>
            <select
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '14px', fontWeight: '500', outline: 'none' }}
            >
              {bloodTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', color: '#64748b', marginBottom: '8px', letterSpacing: '0.05em' }}>
              Current Stock
            </label>
            <input
              type="number"
              min="0"
              value={currentStock}
              onChange={(e) => setCurrentStock(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '14px', fontWeight: '500', boxSizing: 'border-box', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', color: '#64748b', marginBottom: '8px', letterSpacing: '0.05em' }}>
              Forecast Days
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={daysAhead}
              onChange={(e) => setDaysAhead(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '14px', fontWeight: '500', boxSizing: 'border-box', outline: 'none' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: '#dc2626',
              color: '#ffffff',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'background-color 0.2s',
              height: '42px',
            }}
          >
            {loading ? 'Calculating Forecast...' : 'Run Forecast'}
          </button>
        </form>

        {error && (
          <div style={{ color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '12px', marginTop: '16px', fontSize: '14px' }}>
            {error}
          </div>
        )}
      </div>

      {/* KPI GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="card" style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase' }}>Current Stock</span>
          <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0 4px 0', color: '#0f172a' }}>{parsedStock}</h1>
          <small style={{ color: '#64748b' }}>Units Available</small>
        </div>

        <div className="card" style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase' }}>Predicted Demand</span>
          <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0 4px 0', color: '#0f172a' }}>{predictedDemand}</h1>
          <small style={{ color: '#64748b' }}>Next {daysAhead} Days</small>
        </div>

        <div className="card" style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase' }}>Expected Shortage</span>
          <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0 4px 0', color: shortage > 0 ? '#dc2626' : '#0f172a' }}>{shortage}</h1>
          <small style={{ color: '#64748b' }}>Units Needed</small>
        </div>

        <div className="card" style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase' }}>Risk Status</span>
          <div style={{ margin: '12px 0 6px 0' }}>
            <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', backgroundColor: currentRisk.bg, color: currentRisk.text, border: `1px solid ${currentRisk.border}` }}>
              {riskLevel} RISK
            </span>
          </div>
          <small style={{ color: '#64748b' }}>Supply Status</small>
        </div>
      </div>

      {/* FORECAST CHART COMPONENT WITH PASSED CURRENT STOCK */}
      <ForecastChart 
        result={result} 
        bloodType={bloodType} 
        currentStock={currentStock} 
        loading={loading} 
      />

      {/* DECISION SUPPORT & RISK TABLES */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        <div className="card" style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', margin: '0 0 16px 0', color: '#0f172a' }}>AI Decision Support</h3>
          <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: currentRisk.bg, border: `1px solid ${currentRisk.border}` }}>
            <p style={{ fontWeight: '600', margin: '0 0 8px 0', fontSize: '14px', color: currentRisk.text }}>
              Action Protocol ({riskLevel} Risk):
            </p>
            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: '1.7', color: '#334155' }}>
              {riskLevel === 'HIGH' && (
                <>
                  <li>Critical shortage predicted for {bloodType}.</li>
                  <li>Notify eligible donors immediately via SMS.</li>
                  <li>Schedule emergency blood drives.</li>
                  <li>Prioritize critical inventory allocation.</li>
                  <li>Alert nearby participating hospitals.</li>
                </>
              )}
              {riskLevel === 'MEDIUM' && (
                <>
                  <li>Increase donor outreach campaigns.</li>
                  <li>Monitor stock levels daily.</li>
                  <li>Prepare secondary collection plans.</li>
                </>
              )}
              {riskLevel === 'LOW' && (
                <>
                  <li>Inventory levels are healthy.</li>
                  <li>Continue normal donor recruitment programs.</li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="card" style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', margin: '0 0 16px 0', color: '#0f172a' }}>Blood Group Risk Assessment</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                  <th style={{ padding: '10px 8px' }}>Type</th>
                  <th style={{ padding: '10px 8px' }}>Stock</th>
                  <th style={{ padding: '10px 8px' }}>Demand</th>
                  <th style={{ padding: '10px 8px' }}>Deficit</th>
                  <th style={{ padding: '10px 8px' }}>Risk</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 8px', fontWeight: '700' }}>{bloodType}</td>
                  <td style={{ padding: '12px 8px' }}>{parsedStock}</td>
                  <td style={{ padding: '12px 8px' }}>{predictedDemand}</td>
                  <td style={{ padding: '12px 8px' }}>{shortage}</td>
                  <td style={{ padding: '12px 8px' }}>
                    <span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', backgroundColor: currentRisk.bg, color: currentRisk.text, border: `1px solid ${currentRisk.border}` }}>
                      {riskLevel}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}