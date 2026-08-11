import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts'

export default function ForecastChart({ result, bloodType = 'O+', currentStock = 0, loading = false }) {
  // Extract real backend response payload cleanly
  const rawData = Array.isArray(result)
    ? result
    : result?.forecast || result?.data || result?.predictions || []

  // Map backend response directly without mock dataset fallbacks
  const chartData = rawData.map((item, index) => ({
    name: item.date || item.day || item.timestamp || `Day ${index + 1}`,
    actual: item.actual !== undefined && item.actual !== null ? Number(item.actual) : null,
    predicted: item.predicted !== undefined && item.predicted !== null ? Number(item.predicted) : 0,
    stock: Number(currentStock),
  }))

  const numericStock = Number(currentStock) || 0

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '24px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0, color: '#0f172a' }}>
            Demand Forecast Trend
          </h3>
          <p style={{ color: '#64748b', margin: '4px 0 0 0', fontSize: '13px' }}>
            Live prediction from AI forecasting service
          </p>
        </div>

        <span style={{ backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', border: '1px solid #e2e8f0' }}>
          Group: {bloodType}
        </span>
      </div>

      {/* LEGEND WITH CURRENT STOCK */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '20px', marginBottom: '16px', fontSize: '13px', fontWeight: '600' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2563eb' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2563eb' }} />
          Actual Demand
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#dc2626' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#dc2626' }} />
          Predicted Demand
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#16a34a' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#16a34a' }} />
          Current Stock Baseline
        </div>
      </div>

      <div style={{ width: '100%', height: 320 }}>
        {loading ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: '14px' }}>
            Fetching live AI predictions...
          </div>
        ) : chartData.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '14px' }}>
            No live forecast data returned.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="predictedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
              <Area 
                type="monotone" 
                dataKey="actual" 
                stroke="#2563eb" 
                strokeWidth={2.5} 
                fillOpacity={1} 
                fill="url(#actualGrad)" 
                connectNulls
              />
              <Area 
                type="monotone" 
                dataKey="predicted" 
                stroke="#dc2626" 
                strokeWidth={2.5} 
                strokeDasharray="4 4" 
                fillOpacity={1} 
                fill="url(#predictedGrad)" 
              />
              
              {/* LIVE STOCK THRESHOLD LINE */}
              <ReferenceLine 
                y={numericStock} 
                stroke="#16a34a" 
                strokeWidth={2} 
                strokeDasharray="3 3" 
                label={{ value: `Stock (${numericStock})`, fill: '#16a34a', fontSize: 12, position: 'top' }} 
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}