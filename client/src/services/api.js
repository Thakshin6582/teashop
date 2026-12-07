import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  response => response,
  error => Promise.reject(error.response?.data || { message: error.message || 'Unable to reach the Zip Royal server.' }),
)

export default api
