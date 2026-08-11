import { useEffect, useState } from 'react'
import {
  getDonors,
  addDonor,
  updateDonor,
  deleteDonor,
} from '../services/donorService.js'

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const genderOptions = ['Male', 'Female', 'Other']

export default function Donors() {
  const [donors, setDonors] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: '',
    bloodType: 'O+',
    gender: 'Male',
    county: '',
    phone: '',
    email: '',
    status: 'Eligible',
  })

  // Load real data directly from Firebase Firestore
  const loadDonors = async () => {
    try {
      setLoading(true)
      const data = await getDonors()
      console.log('Firebase Donors Loaded:', data)
      setDonors(data || [])
    } catch (error) {
      console.error('Firebase Donors Loading Error:', error)
      alert('Failed to load donors from Firebase: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDonors()
  }, [])

  // Handle Registering New Donor
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.name.trim() || !form.phone.trim()) {
      alert('Please provide at least a donor name and contact phone number.')
      return
    }

    setSaving(true)

    try {
      // Enforce a 3-second registration processing delay
      await new Promise((resolve) => setTimeout(resolve, 3000))

      const newDonorPayload = {
        name: form.name.trim(),
        bloodType: form.bloodType,
        gender: form.gender,
        county: form.county.trim() || 'N/A',
        phone: form.phone.trim(),
        email: form.email.trim() || 'N/A',
        status: form.status,
        registeredAt: new Date().toISOString().split('T')[0],
      }

      const docRef = await addDonor(newDonorPayload)

      // Optimistically update local UI state
      setDonors((prev) => [
        ...prev,
        { id: docRef.id || docRef, ...newDonorPayload },
      ])

      // Reset Form
      setForm({
        name: '',
        bloodType: 'O+',
        gender: 'Male',
        county: '',
        phone: '',
        email: '',
        status: 'Eligible',
      })
    } catch (error) {
      console.error('FIREBASE SAVE ERROR:', error)
      alert('Firebase Error: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  // Toggle Donor Status (Eligible <-> Ineligible)
  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Eligible' ? 'Ineligible' : 'Eligible'

    // Optimistically update state
    setDonors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: nextStatus } : d))
    )

    try {
      await updateDonor(id, { status: nextStatus })
    } catch (error) {
      console.error('FIREBASE STATUS UPDATE ERROR:', error)
      alert('Failed to update donor status in Firebase.')
      await loadDonors()
    }
  }

  // Delete Donor Record
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this donor record from Firebase?'
    )

    if (!confirmed) return

    setDonors((prev) => prev.filter((item) => item.id !== id))

    try {
      await deleteDonor(id)
    } catch (error) {
      console.error('FIREBASE DELETE ERROR:', error)
      alert('Failed to delete donor from Firebase.')
      await loadDonors()
    }
  }

  // Real-time calculated KPI metrics
  const totalDonors = donors.length
  const eligibleDonors = donors.filter(
    (d) => (d.status || 'Eligible') === 'Eligible'
  ).length
  const ineligibleDonors = totalDonors - eligibleDonors
  const uniqueBloodTypes = new Set(donors.map((d) => d.bloodType)).size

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
      {/* DASHBOARD HEADER */}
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
                backgroundColor: '#2563eb',
                color: '#ffffff',
                padding: '10px',
                borderRadius: '12px',
                display: 'flex',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
              }}
            >
              <svg
                width="22"
                height="22"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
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
              Donor Management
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
            Register blood donors, track eligibility, and manage contact logs.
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
            Firebase Firestore Connected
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
            Registered Donors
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
            {totalDonors}
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
            Total donors in registry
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
            Eligible Donors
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
            {eligibleDonors}
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: '#16a34a' }}>
            Ready for donation calls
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
            Ineligible / Deferred
          </span>
          <div
            style={{
              fontSize: '36px',
              fontWeight: '800',
              margin: '12px 0 4px 0',
              color: '#d97706',
              letterSpacing: '-0.03em',
            }}
          >
            {ineligibleDonors}
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: '#d97706' }}>
            Temporarily deferred donors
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
            Group Diversity
          </span>
          <div
            style={{
              fontSize: '36px',
              fontWeight: '800',
              margin: '12px 0 4px 0',
              color: '#2563eb',
              letterSpacing: '-0.03em',
            }}
          >
            {uniqueBloodTypes}{' '}
            <span
              style={{ fontSize: '14px', fontWeight: '500', color: '#94a3b8' }}
            >
              / 8
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
            Covered blood types
          </p>
        </div>
      </div>

      {/* REGISTER DONOR FORM */}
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
            Register New Donor
          </h3>
          <p
            style={{
              fontSize: '13px',
              color: '#64748b',
              margin: '4px 0 0 0',
            }}
          >
            Add a new donor profile directly to the Firebase database.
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
              Full Name
            </label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                fontSize: '14px',
                fontWeight: '500',
                outline: 'none',
                color: '#0f172a',
                boxSizing: 'border-box',
              }}
            />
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
              Gender
            </label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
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
              {genderOptions.map((g) => (
                <option key={g} value={g}>
                  {g}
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
              Blood Group
            </label>
            <select
              value={form.bloodType}
              onChange={(e) => setForm({ ...form, bloodType: e.target.value })}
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
              County
            </label>
            <input
              type="text"
              placeholder="e.g. Nakuru"
              value={form.county}
              onChange={(e) => setForm({ ...form, county: e.target.value })}
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                fontSize: '14px',
                fontWeight: '500',
                outline: 'none',
                color: '#0f172a',
                boxSizing: 'border-box',
              }}
            />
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
              Phone Number
            </label>
            <input
              type="text"
              placeholder="+254 700 000 000"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                fontSize: '14px',
                fontWeight: '500',
                outline: 'none',
                color: '#0f172a',
                boxSizing: 'border-box',
              }}
            />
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
              Initial Eligibility Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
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
              <option value="Eligible">Eligible</option>
              <option value="Ineligible">Ineligible / Deferred</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              backgroundColor: '#2563eb',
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
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.2)',
            }}
          >
            {saving ? 'Registering (3s)...' : 'Register Donor'}
          </button>
        </form>
      </div>

      {/* DONORS TABLE */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.03)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h3
              style={{
                fontSize: '16px',
                fontWeight: '700',
                margin: 0,
                color: '#0f172a',
              }}
            >
              Donor Registry (Firebase Live Data)
            </h3>
            <p
              style={{
                fontSize: '13px',
                color: '#64748b',
                margin: '4px 0 0 0',
              }}
            >
              Live overview of registered blood donors and eligibility flags.
            </p>
          </div>
          <button
            onClick={loadDonors}
            style={{
              backgroundColor: '#f1f5f9',
              border: '1px solid #cbd5e1',
              padding: '6px 12px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#475569',
              cursor: 'pointer',
            }}
          >
            Sync Donors
          </button>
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
            Fetching donor records from Firebase...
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
                    Donor Name
                  </th>
                  <th
                    style={{
                      padding: '12px 12px',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Gender
                  </th>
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
                    County
                  </th>
                  <th
                    style={{
                      padding: '12px 12px',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Contact Phone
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
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {donors.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      style={{
                        padding: '32px 12px',
                        textAlign: 'center',
                        color: '#94a3b8',
                      }}
                    >
                      No donor records found in Firebase Firestore.
                    </td>
                  </tr>
                ) : (
                  donors.map((item) => {
                    const isEligible =
                      (item.status || 'Eligible') === 'Eligible'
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
                            {item.name || 'Anonymous Donor'}
                          </span>
                        </td>

                        <td style={{ padding: '16px 12px', color: '#475569' }}>
                          {item.gender || 'N/A'}
                        </td>

                        <td style={{ padding: '16px 12px' }}>
                          <span
                            style={{
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              fontWeight: '700',
                              fontSize: '13px',
                            }}
                          >
                            {item.bloodType}
                          </span>
                        </td>

                        <td style={{ padding: '16px 12px', color: '#475569' }}>
                          {item.county || 'N/A'}
                        </td>

                        <td style={{ padding: '16px 12px', color: '#475569' }}>
                          {item.phone || 'N/A'}
                        </td>

                        <td style={{ padding: '16px 12px' }}>
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: '700',
                              backgroundColor: isEligible
                                ? '#f0fdf4'
                                : '#fffbeb',
                              color: isEligible ? '#16a34a' : '#d97706',
                              border: `1px solid ${
                                isEligible ? '#bbf7d0' : '#fde68a'
                              }`,
                            }}
                          >
                            {isEligible ? 'ELIGIBLE' : 'DEFERRED'}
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
                              onClick={() =>
                                handleToggleStatus(item.id, item.status)
                              }
                              title="Toggle donor eligibility"
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#ffffff',
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                fontWeight: '600',
                                color: '#0f172a',
                                cursor: 'pointer',
                                fontSize: '12px',
                              }}
                            >
                              Toggle Status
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
                                fontSize: '12px',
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