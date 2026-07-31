import { useEffect, useState } from 'react'
import { getRequests, createRequest, updateRequestStatus } from '../services/requestService.js'

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function Requests() {
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState({ hospital: '', bloodType: 'O+', units: 1, urgency: 'normal' })
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null) // Tracks which item is currently saving

  const loadRequests = async () => {
    try {
      setLoading(true)
      const data = await getRequests()
      // Safely extract array whether API returns raw array or nested object { data: [...] }
      const list = Array.isArray(data) ? data : data?.data || []
      setRequests(list)
    } catch (err) {
      console.warn('Could not load requests:', err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await createRequest({ ...form, units: Number(form.units) })
      setForm({ hospital: '', bloodType: 'O+', units: 1, urgency: 'normal' })
      await loadRequests()
    } catch (err) {
      alert(`Failed to create request: ${err.message}`)
    }
  }

  // --- UPDATED STATUS HANDLER ---
  const handleStatus = async (id, status) => {
    if (!id) {
      console.error('Action failed: Unique Request ID is undefined. Check database schema for _id vs id.')
      alert('Cannot update request: Invalid request ID.')
      return
    }

    try {
      setUpdatingId(id)

      // 1. Call backend service API
      await updateRequestStatus(id, status)

      // 2. Optimistically update local React state so UI reflects changes instantly
      setRequests((prev) =>
        prev.map((item) => {
          const itemId = item._id || item.id || item.request_id
          if (itemId === id) {
            return { ...item, status }
          }
          return item
        })
      )
    } catch (err) {
      console.error(`Failed to update status to ${status}:`, err)
      alert(`Could not ${status} request: ${err.message || 'Server error'}`)
    } finally {
      setUpdatingId(null)
    }
  }

  const statusColor = { 
    pending: '#b45309', 
    approved: '#16a34a', 
    rejected: '#b91c1c' 
  }

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>Blood Requests</h2>

      {/* CREATE REQUEST FORM */}
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}
      >
        <div>
          <label style={{ fontSize: 13 }}>Hospital / Requester</label><br />
          <input
            value={form.hospital}
            onChange={(e) => setForm({ ...form, hospital: e.target.value })}
            required
            style={{ padding: 8, borderRadius: 6, border: '1px solid #d1d5db' }}
          />
        </div>
        <div>
          <label style={{ fontSize: 13 }}>Blood Type</label><br />
          <select
            value={form.bloodType}
            onChange={(e) => setForm({ ...form, bloodType: e.target.value })}
            style={{ padding: 8, borderRadius: 6, border: '1px solid #d1d5db' }}
          >
            {bloodTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ fontSize: 13 }}>Units</label><br />
          <input
            type="number"
            min="1"
            value={form.units}
            onChange={(e) => setForm({ ...form, units: e.target.value })}
            style={{ padding: 8, borderRadius: 6, border: '1px solid #d1d5db', width: 80 }}
          />
        </div>
        <div>
          <label style={{ fontSize: 13 }}>Urgency</label><br />
          <select
            value={form.urgency}
            onChange={(e) => setForm({ ...form, urgency: e.target.value })}
            style={{ padding: 8, borderRadius: 6, border: '1px solid #d1d5db' }}
          >
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary">Submit Request</button>
      </form>

      {/* REQUESTS TABLE */}
      <div className="card">
        {loading ? (
          <p>Loading requests...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Hospital</th>
                <th>Blood Type</th>
                <th>Units</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ color: '#6b7280', textAlign: 'center', padding: 20 }}>
                    No requests yet.
                  </td>
                </tr>
              )}
              {requests.map((r) => {
                // Ensure unique ID resolution across MongoDB (_id) or SQL (id) schemas
                const requestId = r._id || r.id || r.request_id
                const isSaving = updatingId === requestId
                const currentStatus = (r.status || 'pending').toLowerCase()

                return (
                  <tr key={requestId}>
                    <td>{r.hospital || r.hospitalName || 'N/A'}</td>
                    <td>{r.bloodType || r.group}</td>
                    <td>{r.units}</td>
                    <td>{r.urgency}</td>
                    <td style={{ color: statusColor[currentStatus] || '#374151', fontWeight: 600, textTransform: 'capitalize' }}>
                      {currentStatus}
                    </td>
                    <td>
                      {currentStatus === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn"
                            disabled={isSaving}
                            style={{
                              background: '#dcfce7',
                              color: '#166534',
                              opacity: isSaving ? 0.6 : 1,
                              cursor: isSaving ? 'not-allowed' : 'pointer'
                            }}
                            onClick={() => handleStatus(requestId, 'approved')}
                          >
                            {isSaving ? 'Updating...' : 'Approve'}
                          </button>
                          <button
                            className="btn"
                            disabled={isSaving}
                            style={{
                              background: '#fee2e2',
                              color: '#991b1b',
                              opacity: isSaving ? 0.6 : 1,
                              cursor: isSaving ? 'not-allowed' : 'pointer'
                            }}
                            onClick={() => handleStatus(requestId, 'rejected')}
                          >
                            {isSaving ? 'Updating...' : 'Reject'}
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: '#9ca3af', fontSize: 13 }}>
                          Action Completed
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}