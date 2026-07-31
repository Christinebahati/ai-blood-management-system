import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

import {
  subscribeToInventory,
  addStock,
  updateStock,
  deleteStock,
} from '../services/inventoryService.js'

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

// Integrated Chart Component
function InlineBloodInventoryChart({ data = [] }) {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="type"
            stroke="#64748b"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <YAxis
            stroke="#64748b"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: '#cbd5e1' }}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}
            formatter={(value) => [`${value} units`, 'Volume']}
          />
          <Bar dataKey="units" fill="#ef4444" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function Inventory() {
  const [stock, setStock] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    bloodType: 'O+',
    units: '',
  })

  // REAL-TIME LISTENER: Collection automatically appears on update
  useEffect(() => {
    setLoading(true)

    const unsubscribe = subscribeToInventory(
      (data) => {
        const sanitizedData = (data || []).map((item) => ({
          ...item,
          units: Number(item.units || 0),
        }))

        setStock(sanitizedData)
        setLoading(false)
      },
      (error) => {
        console.error('Firebase Inventory Listener Error:', error)
        setLoading(false)
      }
    )

    // Unsubscribe from Firestore stream on component unmount
    return () => unsubscribe()
  }, [])

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.units || Number(form.units) <= 0) {
      alert('Please enter a valid number of units.')
      return
    }

    try {
      setSaving(true)

      await addStock({
        bloodType: form.bloodType,
        units: Number(form.units),
      })

      // Reset form (no need to call loadStock; onSnapshot handles UI update)
      setForm({
        bloodType: 'O+',
        units: '',
      })
    } catch (error) {
      console.error('Submit error:', error)
      alert(error.message)
    } finally {
      setSaving(false)
    }
  }

  // Quick Adjust (+1 / -1)
  const handleAdjust = async (id, delta) => {
    const item = stock.find((s) => s.id === id)
    if (!item) return

    const newUnits = Math.max(0, Number(item.units || 0) + delta)

    try {
      await updateStock(id, { units: newUnits })
    } catch (error) {
      console.error('FIREBASE UPDATE ERROR:', error)
    }
  }

  // Delete Record
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this inventory record?'
    )

    if (!confirmed) return

    try {
      await deleteStock(id)
    } catch (error) {
      console.error('FIREBASE DELETE ERROR:', error)
    }
  }

  // Normalize data across all 8 blood groups (Guarantees zero-state visualization)
  const chartFormattedData = bloodTypes.map((type) => {
    const match = stock.find((s) => s.bloodType === type)
    return {
      type,
      units: match ? Number(match.units || 0) : 0,
    }
  })

  // Real-time calculated metrics
  const totalUnits = stock.reduce(
    (sum, item) => sum + Number(item.units || 0),
    0
  )

  const criticalStock = stock.filter(
    (item) => Number(item.units || 0) < 10
  ).length

  const healthyStock = stock.filter(
    (item) => Number(item.units || 0) >= 10
  ).length

  const capacityPercentage = Math.min(
    Math.round((totalUnits / 500) * 100),
    100
  )

  return (
    <div
      style={{
        maxWidth: '1240px',
        margin: '0 auto',
        padding: '32px 24px',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        color: '#0f172a',
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
      }}
    >
      {/* HEADER */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                backgroundColor: '#ef4444',
                color: '#ffffff',
                padding: '10px',
                borderRadius: '12px',
                display: 'flex',
                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)',
              }}
            >
              <svg
                width="22"
                height="22"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <h1
              style={{
                fontSize: '28px',
                fontWeight: '800',
                margin: 0,
                letterSpacing: '-0.02em',
                color: '#0f172a',
              }}
            >
              Inventory Operations
            </h1>
          </div>
          <p
            style={{
              color: '#64748b',
              margin: '6px 0 0 0',
              fontSize: '14px',
              fontWeight: '400',
            }}
          >
            Real-time blood bank storage tracking & live supply management.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#22c55e',
            }}
          />
          <span
            style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}
          >
            Live Firestore Stream Active
          </span>
        </div>
      </div>

      {/* METRICS DASHBOARD CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '22px',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: '12px',
                fontWeight: '700',
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Total Storage Volume
            </span>
            <span
              style={{
                backgroundColor: '#f1f5f9',
                color: '#475569',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: '700',
              }}
            >
              Capacity
            </span>
          </div>
          <div
            style={{
              fontSize: '36px',
              fontWeight: '800',
              margin: '12px 0 8px 0',
              color: '#0f172a',
              letterSpacing: '-0.03em',
            }}
          >
            {totalUnits}{' '}
            <span
              style={{ fontSize: '14px', fontWeight: '500', color: '#94a3b8' }}
            >
              units
            </span>
          </div>
          <div
            style={{
              width: '100%',
              backgroundColor: '#f1f5f9',
              height: '6px',
              borderRadius: '3px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${capacityPercentage}%`,
                backgroundColor: '#ef4444',
                height: '100%',
                borderRadius: '3px',
              }}
            />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '22px',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
          }}
        >
          <span
            style={{
              fontSize: '12px',
              fontWeight: '700',
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Active Group Types
          </span>
          <div
            style={{
              fontSize: '36px',
              fontWeight: '800',
              margin: '12px 0 4px 0',
              color: '#0f172a',
              letterSpacing: '-0.03em',
            }}
          >
            {stock.length}{' '}
            <span
              style={{ fontSize: '14px', fontWeight: '500', color: '#94a3b8' }}
            >
              / 8
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
            Registered blood groups in storage
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '22px',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
          }}
        >
          <span
            style={{
              fontSize: '12px',
              fontWeight: '700',
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Healthy Groups (&ge;10 Units)
          </span>
          <div
            style={{
              fontSize: '36px',
              fontWeight: '800',
              margin: '12px 0 4px 0',
              color: '#16a34a',
              letterSpacing: '-0.03em',
            }}
          >
            {healthyStock}
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: '#16a34a' }}>
            Optimal operational levels
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            padding: '22px',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
          }}
        >
          <span
            style={{
              fontSize: '12px',
              fontWeight: '700',
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Critical Groups (&lt;10 Units)
          </span>
          <div
            style={{
              fontSize: '36px',
              fontWeight: '800',
              margin: '12px 0 4px 0',
              color: '#dc2626',
              letterSpacing: '-0.03em',
            }}
          >
            {criticalStock}
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: '#dc2626' }}>
            Immediate donor restock needed
          </p>
        </div>
      </div>

      {/* INTAKE FORM */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '28px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
        }}
      >
        <div style={{ marginBottom: '18px' }}>
          <h3
            style={{
              fontSize: '16px',
              fontWeight: '700',
              margin: 0,
              color: '#0f172a',
            }}
          >
            Stock Intake & Logistics Entry
          </h3>
          <p
            style={{
              fontSize: '13px',
              color: '#64748b',
              margin: '4px 0 0 0',
            }}
          >
            Add received units to update live Firebase database automatically.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            alignItems: 'end',
          }}
        >
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#475569',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Blood Group
            </label>
            <select
              value={form.bloodType}
              onChange={(e) =>
                setForm({
                  ...form,
                  bloodType: e.target.value,
                })
              }
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                fontSize: '14px',
                fontWeight: '600',
                outline: 'none',
                color: '#0f172a',
              }}
            >
              {bloodTypes.map((type) => (
                <option key={type} value={type}>
                  {type} Group
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#475569',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Units Batch Received
            </label>
            <input
              type="number"
              min="1"
              placeholder="e.g. 25"
              value={form.units}
              onChange={(e) =>
                setForm({
                  ...form,
                  units: e.target.value,
                })
              }
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                fontSize: '14px',
                fontWeight: '600',
                outline: 'none',
                color: '#0f172a',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              backgroundColor: '#ef4444',
              color: '#ffffff',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: '700',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.7 : 1,
              transition: 'all 0.2s ease',
              height: '44px',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.2)',
            }}
          >
            {saving ? 'Adding...' : 'Commit to Inventory'}
          </button>
        </form>
      </div>

      {/* CHART SECTION */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '28px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <h3
            style={{
              fontSize: '16px',
              fontWeight: '700',
              margin: 0,
              color: '#0f172a',
            }}
          >
            Storage Volume Distribution Chart
          </h3>
          <p
            style={{
              fontSize: '13px',
              color: '#64748b',
              margin: '4px 0 0 0',
            }}
          >
            Visual analysis across all blood group inventory categories.
          </p>
        </div>

        <InlineBloodInventoryChart data={chartFormattedData} />
      </div>

      {/* DETAILED TABLE */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
        }}
      >
        <div style={{ marginBottom: '20px' }}>
          <h3
            style={{
              fontSize: '16px',
              fontWeight: '700',
              margin: 0,
              color: '#0f172a',
            }}
          >
            Inventory Registry Table
          </h3>
          <p
            style={{
              fontSize: '13px',
              color: '#64748b',
              margin: '4px 0 0 0',
            }}
          >
            Live edit and deletion access. Changes sync across all connected clients instantly.
          </p>
        </div>

        {loading ? (
          <div
            style={{
              padding: '40px',
              textAlign: 'center',
              color: '#64748b',
              fontSize: '14px',
            }}
          >
            Connecting to live Firebase inventory stream...
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: '14px',
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: '1px solid #e2e8f0',
                    color: '#64748b',
                  }}
                >
                  <th
                    style={{
                      padding: '12px 12px',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Blood Group
                  </th>
                  <th
                    style={{
                      padding: '12px 12px',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Stored Volume
                  </th>
                  <th
                    style={{
                      padding: '12px 12px',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Status
                  </th>
                  <th
                    style={{
                      padding: '12px 12px',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      textAlign: 'right',
                    }}
                  >
                    Manage Units
                  </th>
                </tr>
              </thead>

              <tbody>
                {stock.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      style={{
                        padding: '32px 12px',
                        textAlign: 'center',
                        color: '#94a3b8',
                      }}
                    >
                      No blood inventory documents found in Firebase.
                    </td>
                  </tr>
                ) : (
                  stock.map((item) => {
                    const isCritical = item.units < 10
                    return (
                      <tr
                        key={item.id}
                        style={{ borderBottom: '1px solid #f1f5f9' }}
                      >
                        <td style={{ padding: '16px 12px' }}>
                          <span
                            style={{
                              fontWeight: '700',
                              color: '#0f172a',
                              fontSize: '15px',
                            }}
                          >
                            {item.bloodType}
                          </span>
                        </td>

                        <td style={{ padding: '16px 12px' }}>
                          <span
                            style={{
                              fontWeight: '700',
                              color: '#0f172a',
                            }}
                          >
                            {item.units}
                          </span>{' '}
                          <span
                            style={{ fontSize: '12px', color: '#64748b' }}
                          >
                            Units
                          </span>
                        </td>

                        <td style={{ padding: '16px 12px' }}>
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: '700',
                              backgroundColor: isCritical
                                ? '#fef2f2'
                                : '#f0fdf4',
                              color: isCritical ? '#dc2626' : '#16a34a',
                              border: `1px solid ${
                                isCritical ? '#fecaca' : '#bbf7d0'
                              }`,
                            }}
                          >
                            {isCritical ? 'CRITICAL' : 'HEALTHY'}
                          </span>
                        </td>

                        <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                          <div
                            style={{
                              display: 'inline-flex',
                              gap: '6px',
                              alignItems: 'center',
                            }}
                          >
                            <button
                              onClick={() => handleAdjust(item.id, 1)}
                              title="Add 1 unit"
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#ffffff',
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                fontWeight: '700',
                                color: '#0f172a',
                                cursor: 'pointer',
                              }}
                            >
                              +1
                            </button>

                            <button
                              onClick={() => handleAdjust(item.id, -1)}
                              title="Deduct 1 unit"
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#ffffff',
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                fontWeight: '700',
                                color: '#0f172a',
                                cursor: 'pointer',
                              }}
                            >
                              -1
                            </button>

                            <button
                              onClick={() => handleDelete(item.id)}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#fef2f2',
                                border: '1px solid #fecaca',
                                borderRadius: '6px',
                                fontWeight: '600',
                                color: '#dc2626',
                                cursor: 'pointer',
                                marginLeft: '6px',
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}