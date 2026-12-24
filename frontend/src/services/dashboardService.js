import apiClient from '../api/client'

export const dashboardService = {
  getSummary: () => apiClient.get('/dashboard/summary/').then((r) => r.data),
  getAnalytics: (range = '30d') =>
    apiClient.get('/dashboard/analytics/', { params: { range } }).then((r) => r.data),
  getActivity: (days = 30) =>
    apiClient.get('/dashboard/activity/', { params: { days } }).then((r) => r.data),
  getProgress: () => apiClient.get('/dashboard/progress/').then((r) => r.data),
  getAchievements: () => apiClient.get('/dashboard/achievements/').then((r) => r.data),
  getBookmarks: (params = {}) =>
    apiClient.get('/bookmarks/', { params }).then((r) => r.data),
  toggleBookmark: (payload) =>
    apiClient.post('/bookmarks/toggle/', payload).then((r) => r.data),
  deleteBookmark: (id) => apiClient.delete(`/bookmarks/${id}/`),
}
