import axios from 'axios'

const AI_SERVICE_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000'

export async function getForecast({ bloodType, daysAhead = 7, currentStock = 100 }) {
  const response = await axios.post(`${AI_SERVICE_URL}/predict`, {
    blood_type: bloodType,
    days_ahead: Number(daysAhead),       // Ensure integer/number conversion
    current_stock: Number(currentStock), // Pass stock if Python model uses it
  })
  return response.data
}

export async function getForecastHistory() {
  const response = await axios.get(`${AI_SERVICE_URL}/history`)
  return response.data
}