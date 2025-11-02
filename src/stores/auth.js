import { axiosInstance } from '@/plugins/axios'
import router from '@/router'
import { defineStore } from 'pinia'
import { handleError } from '@/helpers/errorHelper'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    loading: false,
    error: null,
    success: null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.user,
  },
  actions: {
    async login(credentials) {
      this.loading = true
      this.error = null
      try {
        const response = await axiosInstance.post('/login', credentials)

        // Save token to localStorage
        const token = response.data.token
        localStorage.setItem('auth_token', token)
        localStorage.setItem('isAuthenticated', 'true')

        // Fetch user data after login
        await this.checkAuth()

        this.success = 'Login berhasil'
      } catch (error) {
        this.error = handleError(error)
      } finally {
        this.loading = false
      }
    },

    async logout() {
      this.loading = true
      try {
        await axiosInstance.post('/logout')
      } catch (error) {
        // Ignore logout errors, clear local data anyway
        console.error('Logout error:', error)
      } finally {
        // Clear local auth data
        localStorage.removeItem('auth_token')
        localStorage.removeItem('isAuthenticated')
        this.user = null
        this.loading = false
        router.push({ name: 'login' })
      }
    },

    async checkAuth() {
      try {
        const response = await axiosInstance.get('/me')
        this.user = response.data.data
        localStorage.setItem('isAuthenticated', 'true')
        return this.user
      } catch (error) {
        this.user = null
        localStorage.removeItem('auth_token')
        localStorage.removeItem('isAuthenticated')
        if (error.response?.status === 401) {
          return null
        }
        throw error
      }
    },

    async initializeAuth() {
      try {
        const token = localStorage.getItem('auth_token')
        const wasAuthenticated = localStorage.getItem('isAuthenticated') === 'true'

        if (token && wasAuthenticated) {
          await this.checkAuth()
        } else {
          this.user = null
        }
      } catch (error) {
        this.user = null
        localStorage.removeItem('auth_token')
        localStorage.removeItem('isAuthenticated')
      }
    },
  },
})
