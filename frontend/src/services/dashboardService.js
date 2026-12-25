import { ACHIEVEMENTS, ARTICLES, CATEGORIES, QUIZZES } from '../data/knowledgeData'
import { localStore } from '../data/localStore'

function computeStats() {
  const attempts = localStore.getAttempts().filter((a) => a.status === 'SUBMITTED')
  const bookmarks = localStore.getBookmarks()
  const readArticles = localStore.getReadArticles()
  const avgScore = attempts.length
    ? Math.round(
        attempts.reduce((sum, a) => sum + (a.score_percentage || 0), 0) / attempts.length,
      )
    : 0
  const bestScore = attempts.length
    ? Math.max(...attempts.map((a) => a.score_percentage || 0))
    : 0
  const activityMap = localStore.getActivity()
  const activeDays = Object.keys(activityMap).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).length

  return {
    attempts,
    bookmarks,
    readArticles,
    avgScore,
    bestScore,
    activeDays,
  }
}

export const dashboardService = {
  getSummary: async () => {
    const { attempts, bookmarks, readArticles, avgScore, bestScore, activeDays } = computeStats()
    return {
      total_quizzes_attempted: attempts.length,
      average_score: avgScore,
      best_score: bestScore,
      articles_read: readArticles.length,
      bookmarks_count: bookmarks.length,
      current_streak: Math.max(1, activeDays),
      available_articles: ARTICLES.length,
      available_quizzes: QUIZZES.length,
      available_categories: CATEGORIES.length,
    }
  },

  getAnalytics: async () => {
    const { attempts } = computeStats()
    const score_trend = attempts
      .slice(0, 8)
      .reverse()
      .map((a, idx) => ({
        label: a.quiz_title?.slice(0, 14) || `Quiz ${idx + 1}`,
        score: a.score_percentage || 0,
        date: (a.submitted_at || a.started_at || '').slice(0, 10),
      }))

    const category_breakdown = CATEGORIES.slice(0, 6).map((cat) => {
      const catAttempts = attempts.filter((a) => a.category?.slug === cat.slug)
      const accuracy = catAttempts.length
        ? Math.round(
            catAttempts.reduce((sum, a) => sum + (a.score_percentage || 0), 0) / catAttempts.length,
          )
        : 0
      return {
        category: cat.name,
        slug: cat.slug,
        attempts: catAttempts.length,
        accuracy,
      }
    })

    return { score_trend, category_breakdown }
  },

  getActivity: async (days = 30) => {
    const map = localStore.getActivity()
    const items = []
    const now = new Date()
    for (let i = days - 1; i >= 0; i -= 1) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      items.push({ date: key, count: map[key] || 0 })
    }
    return { days, activity: items }
  },

  getProgress: async () => {
    const { readArticles, attempts } = computeStats()
    const progress = CATEGORIES.map((cat) => {
      const catArticles = ARTICLES.filter((a) => a.category.slug === cat.slug)
      const readCount = catArticles.filter((a) => readArticles.includes(a.slug)).length
      const catAttempts = attempts.filter((a) => a.category?.slug === cat.slug).length
      const pct = catArticles.length ? Math.round((readCount / catArticles.length) * 100) : 0
      return {
        category_name: cat.name,
        category_slug: cat.slug,
        articles_read: readCount,
        total_articles: catArticles.length,
        quizzes_completed: catAttempts,
        completion_percentage: pct,
      }
    })
    return { results: progress }
  },

  getAchievements: async () => {
    const { attempts, bookmarks, readArticles, bestScore } = computeStats()
    const achievements = ACHIEVEMENTS.map((item) => {
      let current = 0
      if (item.type === 'quizzes') current = attempts.length
      if (item.type === 'articles') current = readArticles.length
      if (item.type === 'bookmarks') current = bookmarks.length
      if (item.type === 'best_score') current = bestScore
      return {
        ...item,
        current,
        unlocked: current >= item.threshold,
      }
    })
    return { results: achievements }
  },

  getBookmarks: async () => {
    const bookmarks = localStore.getBookmarks()
    return { count: bookmarks.length, results: bookmarks }
  },

  toggleBookmark: async (payload = {}) => {
    const contentType = payload.content_type || payload.target_type || 'ARTICLE'
    const slug = String(payload.slug || payload.target_id || '')
    const bookmarks = localStore.getBookmarks()
    const existing = bookmarks.find(
      (b) => b.content_type === contentType && String(b.slug) === slug,
    )
    if (existing) {
      localStore.saveBookmarks(bookmarks.filter((b) => b.id !== existing.id))
      return { bookmarked: false, is_bookmarked: false, id: null }
    }
    const entry = {
      id: `bm-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      content_type: contentType,
      target_type: contentType,
      target_id: payload.target_id || slug,
      slug,
      title: payload.title || slug,
      summary: payload.summary || '',
      category_name: payload.category_name || 'General Knowledge',
      created_at: new Date().toISOString(),
    }
    localStore.saveBookmarks([entry, ...bookmarks])
    localStore.recordActivity('bookmark')
    return { bookmarked: true, is_bookmarked: true, id: entry.id, bookmark: entry }
  },

  deleteBookmark: async (id) => {
    const bookmarks = localStore.getBookmarks()
    localStore.saveBookmarks(bookmarks.filter((b) => b.id !== id))
    return { deleted: true }
  },
}
