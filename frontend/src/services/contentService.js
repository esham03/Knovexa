import { ARTICLES, CATEGORIES, CURRENT_AFFAIRS, FACTS, TOPICS } from '../data/knowledgeData'
import { localStore } from '../data/localStore'

function paginate(items, params = {}) {
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = Math.max(1, Number(params.page_size) || 20)
  const start = (page - 1) * pageSize
  const results = items.slice(start, start + pageSize)
  return {
    count: items.length,
    next: start + pageSize < items.length ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results,
  }
}

function matchesQuery(text, query) {
  if (!query) return true
  return String(text || '').toLowerCase().includes(query.toLowerCase())
}

export const contentService = {
  getCategories: async (params = {}) => {
    let list = [...CATEGORIES]
    if (params.featured === true || params.featured === 'true') {
      list = list.filter((c) => c.is_featured)
    }
    if (params.search || params.q) {
      const q = params.search || params.q
      list = list.filter((c) => matchesQuery(c.name, q) || matchesQuery(c.description, q))
    }
    return paginate(list, params)
  },

  getCategory: async (slug) => {
    const found = CATEGORIES.find((c) => c.slug === slug)
    if (!found) throw new Error('Category not found')
    const topics = TOPICS.filter((t) => t.category_slug === slug)
    const articles = ARTICLES.filter((a) => a.category.slug === slug)
    const facts = FACTS.filter((f) => f.category.slug === slug)
    return { ...found, topics, articles, facts }
  },

  getTopics: async (params = {}) => {
    let list = [...TOPICS]
    if (params.category) list = list.filter((t) => t.category_slug === params.category)
    return paginate(list, params)
  },

  getTopic: async (slug) => {
    const found = TOPICS.find((t) => t.slug === slug)
    if (!found) throw new Error('Topic not found')
    const category = CATEGORIES.find((c) => c.slug === found.category_slug)
    const articles = ARTICLES.filter((a) => a.topic.slug === slug)
    return { ...found, category, articles }
  },

  getArticles: async (params = {}) => {
    let list = [...ARTICLES]
    if (params.featured === true || params.featured === 'true') {
      list = list.filter((a) => a.is_featured)
    }
    if (params.category) {
      list = list.filter((a) => a.category.slug === params.category)
    }
    if (params.difficulty) {
      list = list.filter((a) => a.difficulty === params.difficulty)
    }
    if (params.search || params.q) {
      const q = params.search || params.q
      list = list.filter(
        (a) =>
          matchesQuery(a.title, q) ||
          matchesQuery(a.summary, q) ||
          matchesQuery(a.category.name, q),
      )
    }
    const readSlugs = localStore.getReadArticles()
    return paginate(
      list.map((a) => ({ ...a, is_read: readSlugs.includes(a.slug) })),
      params,
    )
  },

  getArticle: async (slug) => {
    const found = ARTICLES.find((a) => a.slug === slug)
    if (!found) throw new Error('Article not found')
    const readSlugs = localStore.getReadArticles()
    const bookmarks = localStore.getBookmarks()
    const isBookmarked = bookmarks.some((b) => b.content_type === 'ARTICLE' && b.slug === slug)
    return {
      ...found,
      is_read: readSlugs.includes(slug),
      is_bookmarked: isBookmarked,
    }
  },

  markArticleRead: async (slug) => {
    const readSlugs = localStore.getReadArticles()
    if (!readSlugs.includes(slug)) {
      localStore.saveReadArticles([...readSlugs, slug])
      localStore.recordActivity('article')
    }
    return { status: 'ok', slug, is_read: true }
  },

  getFacts: async (params = {}) => {
    let list = [...FACTS]
    if (params.category) list = list.filter((f) => f.category.slug === params.category)
    if (params.search || params.q) {
      const q = params.search || params.q
      list = list.filter((f) => matchesQuery(f.title, q) || matchesQuery(f.fact_text, q))
    }
    return paginate(list, params)
  },

  getDailyFact: async () => {
    const dayIndex = new Date().getDate() % FACTS.length
    return FACTS[dayIndex]
  },

  getRandomFact: async (params = {}) => {
    const pool = params.exclude_id
      ? FACTS.filter((f) => String(f.id) !== String(params.exclude_id))
      : FACTS
    const source = pool.length ? pool : FACTS
    return source[Math.floor(Math.random() * source.length)]
  },

  getCurrentAffairs: async (params = {}) => {
    let list = [...CURRENT_AFFAIRS]
    if (params.highlighted === true || params.highlighted === 'true') {
      list = list.filter((item) => item.is_highlighted)
    }
    if (params.category) {
      list = list.filter((item) => item.category.slug === params.category)
    }
    if (params.importance) {
      list = list.filter((item) => item.importance === params.importance)
    }
    if (params.year_month) {
      list = list.filter((item) => item.year_month === params.year_month)
    }
    if (params.search || params.q) {
      const q = params.search || params.q
      list = list.filter((i) => matchesQuery(i.title, q) || matchesQuery(i.summary, q))
    }
    return paginate(list, params)
  },

  getCurrentAffair: async (slug) => {
    const found = CURRENT_AFFAIRS.find((i) => i.slug === slug)
    if (!found) throw new Error('Current affair entry not found')
    return found
  },

  getCurrentAffairMonths: async () => {
    const grouped = {}
    for (const item of CURRENT_AFFAIRS) {
      grouped[item.year_month] = (grouped[item.year_month] || 0) + 1
    }
    return {
      months: Object.entries(grouped)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([year_month, count]) => ({ year_month, count })),
    }
  },

  getMonthlyCurrentAffairs: async (yearMonth) => {
    const items = CURRENT_AFFAIRS.filter((i) => i.year_month === yearMonth)
    return {
      year_month: yearMonth,
      count: items.length,
      results: items,
    }
  },

  searchAll: async (params = {}) => {
    const q = (params.q || '').trim()
    const type = (params.type || '').toUpperCase()

    const categories = (!type || type === 'CATEGORY')
      ? CATEGORIES.filter((c) => matchesQuery(c.name, q) || matchesQuery(c.description, q))
      : []
    const articles = (!type || type === 'ARTICLE')
      ? ARTICLES.filter((a) => matchesQuery(a.title, q) || matchesQuery(a.summary, q) || matchesQuery(a.content_markdown, q))
      : []
    const facts = (!type || type === 'FACT')
      ? FACTS.filter((f) => matchesQuery(f.title, q) || matchesQuery(f.fact_text, q))
      : []
    const current_affairs = (!type || type === 'CURRENT_AFFAIR')
      ? CURRENT_AFFAIRS.filter((c) => matchesQuery(c.title, q) || matchesQuery(c.summary, q))
      : []

    return {
      query: q,
      total: categories.length + articles.length + facts.length + current_affairs.length,
      categories,
      articles,
      facts,
      current_affairs,
      quizzes: [],
    }
  },

  getSearchSuggestions: async (q = '', limit = 8) => {
    const trimmed = q.trim()
    if (!trimmed) return { suggestions: [] }
    const pool = [
      ...ARTICLES.map((a) => ({ label: a.title, type: 'article', slug: a.slug })),
      ...CATEGORIES.map((c) => ({ label: c.name, type: 'category', slug: c.slug })),
      ...CURRENT_AFFAIRS.map((c) => ({ label: c.title, type: 'current_affair', slug: c.slug })),
      ...FACTS.map((f) => ({ label: f.title, type: 'fact', slug: String(f.id) })),
    ]
    const suggestions = pool.filter((item) => matchesQuery(item.label, trimmed)).slice(0, limit)
    return { suggestions }
  },
}
