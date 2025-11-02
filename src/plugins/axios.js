import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL

axios.defaults.baseURL = baseURL
axios.defaults.headers.common['Accept'] = 'application/json'
axios.defaults.headers.common['Content-Type'] = 'application/json'

// Request interceptor - attach bearer token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Response interceptor - handle errors
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    // Auto logout on 401 (except for login/register endpoints)
    if (error.response?.status === 401 && !error.config.url.includes('/login')) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('isAuthenticated')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export const axiosInstance = axios
