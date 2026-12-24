import apiClient from '../api/client'

export const quizService = {
  getQuizzes: (params = {}) => apiClient.get('/quizzes/', { params }).then((r) => r.data),
  getQuiz: (slug) => apiClient.get(`/quizzes/${slug}/`).then((r) => r.data),
  getDailyQuiz: () => apiClient.get('/quizzes/daily/').then((r) => r.data),
  getDailyQuestion: () => apiClient.get('/quizzes/daily-question/').then((r) => r.data),
  checkDailyQuestion: (payload) =>
    apiClient.post('/quizzes/daily-question/check/', payload).then((r) => r.data),
  startQuiz: (slug) => apiClient.post(`/quizzes/${slug}/start/`).then((r) => r.data),
  startRandomQuiz: (payload) =>
    apiClient.post('/quizzes/random/start/', payload).then((r) => r.data),
  getAttempts: (params = {}) => apiClient.get('/attempts/', { params }).then((r) => r.data),
  getAttempt: (attemptId) => apiClient.get(`/attempts/${attemptId}/`).then((r) => r.data),
  saveAnswer: (attemptId, payload) =>
    apiClient.post(`/attempts/${attemptId}/answers/`, payload).then((r) => r.data),
  submitAttempt: (attemptId, payload = {}) =>
    apiClient.post(`/attempts/${attemptId}/submit/`, payload).then((r) => r.data),
  getAttemptResult: (attemptId) =>
    apiClient.get(`/attempts/${attemptId}/result/`).then((r) => r.data),
}
