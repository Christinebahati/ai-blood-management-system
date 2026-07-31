import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function InventoryChart({ data = [], isLoading = false }) {
  // Normalize live API payload keys safely
  const chartData = data.map((item) => ({
    bloodType: item.bloodType ?? item.blood_type ?? item.group ?? item.type ?? 'Unknown',
    units: Number(item.units ?? item.count ?? item.quantity ?? item.stock ?? 0),
  }));

  return (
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
      <div
        style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0, color: '#0f172a' }}>
            Current Blood Inventory Levels
          </h3>
          <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' }}>
            Real-time stock count per blood group
          </p>
        </div>
      </div>

      <div style={{ width: '100%', height: '320px', position: 'relative' }}>
        {isLoading ? (
          <div
            style={{
              display: 'flex',
              height: '100%',
              alignItems: 'center',
              justify: 'center',
              color: '#64748b',
              fontSize: '14px',
            }}
          >
            Loading inventory levels...
          </div>
        ) : chartData.length === 0 ? (
          <div
            style={{
              display: 'flex',
              height: '100%',
              alignItems: 'center',
              justify: 'center',
              color: '#94a3b8',
              fontSize: '14px',
            }}
          >
            No inventory data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="bloodType" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                domain={[0, 15]}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '12px',
                }}
                formatter={(value) => [`${value} Units`, 'Available Stock']}
              />
              <Bar dataKey="units" fill="#dc2626" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}