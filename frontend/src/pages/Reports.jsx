import { useEffect, useState } from 'react'
import { getInventory } from '../services/inventoryService.js'
import { getRequests } from '../services/requestService.js'
import { getDonors } from '../services/donorService.js'

export default function Reports() {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const [donors, stock, requests] = await Promise.all([
          getDonors(),
          getInventory(),
          getRequests(),
        ])
        setSummary({
          totalDonors: donors.length,
          totalUnits: stock.reduce((sum, s) => sum + (s.units || 0), 0),
          totalRequests: requests.length,
          approvedRequests: requests.filter((r) => r.status === 'approved').length,
          rejectedRequests: requests.filter((r) => r.status === 'rejected').length,
        })
      } catch (err) {
        console.warn('Could not build report:', err.message)
      }
    }
    load()
  }, [])

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>Reports</h2>
      <div className="card">
        {!summary ? (
          <p>Loading report data...</p>
        ) : (
          <table>
            <tbody>
              <tr><td>Total Donors</td><td>{summary.totalDonors}</td></tr>
              <tr><td>Total Units in Stock</td><td>{summary.totalUnits}</td></tr>
              <tr><td>Total Requests</td><td>{summary.totalRequests}</td></tr>
              <tr><td>Approved Requests</td><td>{summary.approvedRequests}</td></tr>
              <tr><td>Rejected Requests</td><td>{summary.rejectedRequests}</td></tr>
            </tbody>
          </table>
        )}
      </div>
      <p style={{ marginTop: 16, color: '#6b7280', fontSize: 14 }}>
        Export to PDF/Excel can be added here using a library such as jsPDF or SheetJS.
      </p>
    </div>
  )
}
