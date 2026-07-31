import axios from 'axios'

const AI_SERVICE_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000'

export async function getForecast({ bloodType, daysAhead = 7 }) {
  const response = await axios.post(`${AI_SERVICE_URL}/predict`, {
    blood_type: bloodType,
    days_ahead: daysAhead,
  })
  return response.data
}

export async function getForecastHistory() {
  const response = await axios.get(`${AI_SERVICE_URL}/history`)
  return response.data
}
