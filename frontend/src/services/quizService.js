import { DAILY_QUESTION, QUIZZES } from '../data/knowledgeData'
import { localStore } from '../data/localStore'

function stripAnswersFromQuiz(quiz) {
  return {
    ...quiz,
    question_count: quiz.questions.length,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      question_text: q.question_text,
      options: q.options,
    })),
  }
}

function getAllQuestions() {
  return QUIZZES.flatMap((q) => q.questions)
}

function buildResultPayload(attempt, quiz) {
  const answersMap = attempt.answers || {}
  const review = quiz.questions.map((q) => {
    const selectedId = answersMap[String(q.id)] || null
    const isCorrect = selectedId === q.correct_option_id
    return {
      question_id: q.id,
      question_text: q.question_text,
      options: q.options,
      selected_option_id: selectedId,
      correct_option_id: q.correct_option_id,
      is_correct: isCorrect,
      explanation: q.explanation,
    }
  })

  const correctCount = review.filter((r) => r.is_correct).length
  const totalCount = quiz.questions.length
  const scorePct = totalCount ? Math.round((correctCount / totalCount) * 100) : 0

  return {
    id: attempt.id,
    attempt_id: attempt.id,
    quiz_slug: quiz.slug,
    quiz_title: quiz.title,
    category: quiz.category,
    total_questions: totalCount,
    correct_answers: correctCount,
    wrong_answers: totalCount - correctCount,
    score_percentage: scorePct,
    passed: scorePct >= (quiz.pass_percentage || 60),
    submitted_at: attempt.submitted_at,
    review,
  }
}

export const quizService = {
  getQuizzes: async (params = {}) => {
    let list = [...QUIZZES]
    if (params.featured === true || params.featured === 'true') {
      list = list.filter((q) => q.is_featured)
    }
    if (params.category) {
      list = list.filter((q) => q.category.slug === params.category)
    }
    if (params.difficulty) {
      list = list.filter((q) => q.difficulty === params.difficulty)
    }
    if (params.search || params.q) {
      const term = (params.search || params.q).toLowerCase()
      list = list.filter(
        (q) =>
          q.title.toLowerCase().includes(term) ||
          q.description.toLowerCase().includes(term),
      )
    }
    return {
      count: list.length,
      next: null,
      previous: null,
      results: list.map(stripAnswersFromQuiz),
    }
  },

  getQuiz: async (slug) => {
    const quiz = QUIZZES.find((q) => q.slug === slug)
    if (!quiz) throw new Error('Quiz not found')
    return stripAnswersFromQuiz(quiz)
  },

  getDailyQuiz: async () => {
    const daily = QUIZZES.find((q) => q.is_daily) || QUIZZES[0]
    return stripAnswersFromQuiz(daily)
  },

  getDailyQuestion: async () => ({
    id: DAILY_QUESTION.id,
    quiz_slug: DAILY_QUESTION.quiz_slug,
    category: DAILY_QUESTION.category,
    question_text: DAILY_QUESTION.question_text,
    options: DAILY_QUESTION.options,
  }),

  checkDailyQuestion: async ({ selected_option_id }) => {
    const isCorrect = selected_option_id === DAILY_QUESTION.correct_option_id
    localStore.recordActivity('daily_question')
    return {
      question_id: DAILY_QUESTION.id,
      selected_option_id,
      correct_option_id: DAILY_QUESTION.correct_option_id,
      is_correct: isCorrect,
      explanation: DAILY_QUESTION.explanation,
    }
  },

  startQuiz: async (slug) => {
    const quiz = QUIZZES.find((q) => q.slug === slug)
    if (!quiz) throw new Error('Quiz not found')
    const attemptId = `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    const attempt = {
      id: attemptId,
      quiz_slug: quiz.slug,
      quiz_title: quiz.title,
      category: quiz.category,
      status: 'IN_PROGRESS',
      started_at: new Date().toISOString(),
      submitted_at: null,
      answers: {},
      score_percentage: null,
      total_questions: quiz.questions.length,
      correct_answers: 0,
    }
    const attempts = localStore.getAttempts()
    localStore.saveAttempts([attempt, ...attempts])
    return {
      ...attempt,
      attempt_id: attemptId,
      time_limit_minutes: quiz.time_limit_minutes,
      questions: stripAnswersFromQuiz(quiz).questions,
    }
  },

  startRandomQuiz: async () => {
    const pick = QUIZZES[Math.floor(Math.random() * QUIZZES.length)]
    return quizService.startQuiz(pick.slug)
  },

  getAttempts: async () => {
    const attempts = localStore.getAttempts()
    return {
      count: attempts.length,
      results: attempts,
    }
  },

  getAttempt: async (attemptId) => {
    const attempts = localStore.getAttempts()
    const attempt = attempts.find((a) => a.id === attemptId)
    if (!attempt) throw new Error('Quiz attempt not found')
    const quiz = QUIZZES.find((q) => q.slug === attempt.quiz_slug) || QUIZZES[0]
    return {
      ...attempt,
      attempt_id: attempt.id,
      time_limit_minutes: quiz.time_limit_minutes,
      questions: stripAnswersFromQuiz(quiz).questions,
    }
  },

  saveAnswer: async (attemptId, { question_id, selected_option_id }) => {
    const attempts = localStore.getAttempts()
    const updated = attempts.map((a) => {
      if (a.id !== attemptId) return a
      return {
        ...a,
        answers: {
          ...(a.answers || {}),
          [String(question_id)]: selected_option_id,
        },
      }
    })
    localStore.saveAttempts(updated)
    return { status: 'saved', question_id, selected_option_id }
  },

  submitAttempt: async (attemptId, payload = {}) => {
    const attempts = localStore.getAttempts()
    const target = attempts.find((a) => a.id === attemptId)
    if (!target) throw new Error('Quiz attempt not found')

    const mergedAnswers = {
      ...(target.answers || {}),
      ...(payload.answers || {}),
    }
    const quiz = QUIZZES.find((q) => q.slug === target.quiz_slug) || QUIZZES[0]
    const submittedAt = new Date().toISOString()
    const tempAttempt = { ...target, answers: mergedAnswers, submitted_at: submittedAt }
    const result = buildResultPayload(tempAttempt, quiz)

    const updated = attempts.map((a) =>
      a.id === attemptId
        ? {
            ...a,
            answers: mergedAnswers,
            status: 'SUBMITTED',
            submitted_at: submittedAt,
            correct_answers: result.correct_answers,
            score_percentage: result.score_percentage,
            passed: result.passed,
          }
        : a,
    )
    localStore.saveAttempts(updated)
    localStore.recordActivity('quiz')
    return result
  },

  getAttemptResult: async (attemptId) => {
    const attempts = localStore.getAttempts()
    const target = attempts.find((a) => a.id === attemptId)
    if (!target) throw new Error('Quiz result not found')
    const quiz = QUIZZES.find((q) => q.slug === target.quiz_slug) || QUIZZES[0]
    return buildResultPayload(target, quiz)
  },

  getQuestionCount: () => getAllQuestions().length,
}
