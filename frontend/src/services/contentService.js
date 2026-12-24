import apiClient from '../api/client'

export const contentService = {
  getCategories: (params = {}) =>
    apiClient.get('/categories/', { params }).then((r) => r.data),
  getCategory: (slug) => apiClient.get(`/categories/${slug}/`).then((r) => r.data),
  getTopics: (params = {}) => apiClient.get('/topics/', { params }).then((r) => r.data),
  getTopic: (slug) => apiClient.get(`/topics/${slug}/`).then((r) => r.data),
  getArticles: (params = {}) => apiClient.get('/articles/', { params }).then((r) => r.data),
  getArticle: (slug) => apiClient.get(`/articles/${slug}/`).then((r) => r.data),
  markArticleRead: (slug) =>
    apiClient.post(`/articles/${slug}/mark-read/`).then((r) => r.data),
  getFacts: (params = {}) => apiClient.get('/facts/', { params }).then((r) => r.data),
  getDailyFact: () => apiClient.get('/facts/daily/').then((r) => r.data),
  getRandomFact: (params = {}) =>
    apiClient.get('/facts/random/', { params }).then((r) => r.data),
  getCurrentAffairs: (params = {}) =>
    apiClient.get('/current-affairs/', { params }).then((r) => r.data),
  getCurrentAffair: (slug) =>
    apiClient.get(`/current-affairs/${slug}/`).then((r) => r.data),
  getCurrentAffairMonths: () =>
    apiClient.get('/current-affairs/months/').then((r) => r.data),
  getMonthlyCurrentAffairs: (yearMonth) =>
    apiClient.get(`/current-affairs/monthly/${yearMonth}/`).then((r) => r.data),
  searchAll: (params = {}) => apiClient.get('/search/', { params }).then((r) => r.data),
  getSearchSuggestions: (q, limit = 8) =>
    apiClient
      .get('/search/suggestions/', { params: { q, limit } })
      .then((r) => r.data),
}
