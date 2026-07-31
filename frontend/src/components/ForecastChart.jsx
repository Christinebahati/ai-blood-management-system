import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export default function ForecastChart({ result, bloodType = 'O+' }) {
  // Normalize historical and forecast data into a unified stream
  const buildChartData = (forecastResult) => {
    if (!forecastResult) return [];

    const historicalRaw = forecastResult.historical ?? forecastResult.actuals ?? forecastResult.actual ?? [];
    const forecastRaw = forecastResult.forecast ?? [];

    const normalize = (item) => ({
      day: item.day ?? item.date ?? item.label ?? item.timestamp ?? null,
      actual: item.actual ?? item.actualDemand ?? item.actual_demand ?? undefined,
      predicted: item.predicted ?? item.predictedDemand ?? item.predicted_demand ?? undefined,
    });

    const merged = new Map();

    for (const raw of historicalRaw) {
      const { day, actual } = normalize(raw);
      if (day == null) continue;
      merged.set(day, { day, actual: actual ?? null, predicted: null });
    }

    forecastRaw.forEach((raw, idx) => {
      const { day, actual, predicted } = normalize(raw);
      const key = day ?? `forecast-${idx}`;
      const existing = merged.get(key) || { day: key, actual: null, predicted: null };
      merged.set(key, {
        ...existing,
        predicted: predicted ?? existing.predicted ?? null,
        actual: actual !== undefined ? actual : existing.actual,
      });
    });

    const rows = Array.from(merged.values());
    const lastHistoricalIdx = [...rows.keys()]
      .reverse()
      .find((i) => rows[i].actual != null && rows[i].predicted == null);
    const firstForecastIdx = rows.findIndex((r) => r.predicted != null);

    if (
      lastHistoricalIdx !== undefined &&
      firstForecastIdx !== -1 &&
      rows[firstForecastIdx].actual == null
    ) {
      rows[firstForecastIdx].actual = rows[lastHistoricalIdx].actual;
    }

    return rows;
  };

  const chartData = buildChartData(result);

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0, color: '#0f172a' }}>
          Demand Forecast Trend
        </h3>
        <span style={{ fontSize: '12px', color: '#64748b', backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '6px' }}>
          Group: {bloodType}
        </span>
      </div>

      <div style={{ width: '100%', height: '360px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#dc2626" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#dc2626" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} tickLine={false} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                border: 'none',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '12px',
              }}
            />
            <Legend verticalAlign="top" height={36} align="right" />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#2563eb"
              strokeWidth={2.5}
              connectNulls={true}
              fillOpacity={1}
              fill="url(#colorActual)"
              name="Actual Demand"
            />
            <Area
              type="monotone"
              dataKey="predicted"
              stroke="#dc2626"
              strokeWidth={2.5}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#colorPredicted)"
              name="Predicted Demand"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}