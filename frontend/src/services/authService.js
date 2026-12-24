import apiClient from '../api/client'

export const authService = {
  register: (payload) => apiClient.post('/auth/register/', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login/', payload).then((r) => r.data),
  refresh: () => apiClient.post('/auth/token/refresh/').then((r) => r.data),
  logout: () => apiClient.post('/auth/logout/'),
  changePassword: (payload) =>
    apiClient.post('/auth/password/change/', payload).then((r) => r.data),
  requestPasswordReset: (payload) =>
    apiClient.post('/auth/password/reset/', payload).then((r) => r.data),
  confirmPasswordReset: (payload) =>
    apiClient.post('/auth/password/reset/confirm/', payload).then((r) => r.data),
  getMe: () => apiClient.get('/users/me/').then((r) => r.data),
  updateMe: (payload) => apiClient.patch('/users/me/', payload).then((r) => r.data),
  getPreferences: () => apiClient.get('/users/me/preferences/').then((r) => r.data),
  updatePreferences: (payload) =>
    apiClient.patch('/users/me/preferences/', payload).then((r) => r.data),
  deactivate: (password) => apiClient.post('/users/me/deactivate/', { password }),
}
