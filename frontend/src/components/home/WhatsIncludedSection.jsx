import {
  BookOpen,
  Brain,
  Compass,
  Globe2,
  Newspaper,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useTheme } from '../../hooks'
import { cn } from '../../utils/cn'

const FEATURES = [
  {
    title: 'General Knowledge',
    description: 'Explore important facts and information from different subjects and domains.',
    icon: Brain,
    accentLight: 'text-[#1e2440] bg-[#8db9f0]/38 border-[#2d3663]/16',
  },
  {
    title: 'Interactive Quizzes',
    description: 'Test your knowledge through topic-wise quizzes, daily challenges and practice tests.',
    icon: Sparkles,
    accentLight: 'text-[#1e2440] bg-[#f5b69e]/42 border-[#2d3663]/16',
  },
  {
    title: 'Current Affairs',
    description: 'Stay updated with important national and international developments.',
    icon: Newspaper,
    accentLight: 'text-[#1e2440] bg-[#8db9f0]/38 border-[#2d3663]/16',
  },
  {
    title: 'Learning Articles',
    description: 'Read informative articles covering science, history, geography, technology and more.',
    icon: BookOpen,
    accentLight: 'text-[#1e2440] bg-[#f5b69e]/42 border-[#2d3663]/16',
  },
  {
    title: 'Daily Facts',
    description: 'Discover interesting facts and learn something new every day.',
    icon: Globe2,
    accentLight: 'text-[#1e2440] bg-[#8db9f0]/38 border-[#2d3663]/16',
  },
  {
    title: 'Progress Tracking',
    description: 'Track your quiz performance, learning activity, bookmarks and personal progress locally.',
    icon: TrendingUp,
    accentLight: 'text-[#1e2440] bg-[#f5b69e]/42 border-[#2d3663]/16',
  },
  {
    title: 'Topic Exploration',
    description: 'Explore organized categories and subtopics with easy navigation.',
    icon: Compass,
    accentLight: 'text-[#1e2440] bg-[#8db9f0]/38 border-[#2d3663]/16',
  },
  {
    title: 'Search and Discovery',
    description: 'Quickly find educational topics, articles, facts and learning resources.',
    icon: Search,
    accentLight: 'text-[#1e2440] bg-[#f5b69e]/42 border-[#2d3663]/16',
  },
]

export function WhatsIncludedSection() {
  const { isDark } = useTheme()

  return (
    <section
      id="whats-included"
      aria-labelledby="whats-included-heading"
      className={cn(
        'relative w-full py-10 sm:py-12 transition-colors duration-300',
        isDark ? 'text-[#f2f4f1]' : 'text-[#13294b]',
      )}
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'mx-auto mb-7 max-w-2xl space-y-2 rounded-2xl border px-6 py-4 text-center',
            isDark
              ? 'border-[#f2f4f1]/14 bg-[#121316]/90 shadow-[0_8px_24px_rgba(0,0,0,0.28)]'
              : 'border-[#1a3b6e]/14 bg-[#dcebfa]/92 shadow-[0_8px_24px_rgba(26,59,110,0.08)]',
          )}
        >
          <p
            className={cn(
              'text-[11px] font-bold uppercase tracking-[0.16em]',
              isDark ? 'text-[#ffc928]' : 'text-[#3b7dd8]',
            )}
          >
            Platform Highlights
          </p>
          <h2
            id="whats-included-heading"
            className={cn(
              'font-heading text-2xl font-extrabold tracking-tight sm:text-3xl',
              isDark ? 'text-[#f2f4f1]' : 'text-[#13294b]',
            )}
          >
            What&apos;s Included in KNOVEXA?
          </h2>
          <p
            className={cn(
              'text-sm font-medium leading-relaxed',
              isDark ? 'text-[#d4d7d2]' : 'text-[#2c476e]',
            )}
          >
            Everything you need to explore, learn and improve your general knowledge.
          </p>
        </motion.div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.03, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn(
                  'flex h-full flex-col gap-3 rounded-2xl border p-4 sm:p-5 select-none transition-colors duration-200',
                  isDark
                    ? 'border-[#f2f4f1]/16 bg-[#191b1f]/86 shadow-[0_8px_24px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(242,244,241,0.16)]'
                    : 'border-[#1a3b6e]/18 bg-white/78 shadow-[0_10px_28px_rgba(26,59,110,0.09),inset_0_1px_1px_rgba(255,255,255,0.95)]',
                )}
              >
                <span
                  className={cn(
                    'inline-flex h-10 w-10 items-center justify-center rounded-xl border',
                    isDark
                      ? 'border-[#ffc928]/35 bg-[#ffc928]/14 text-[#ffc928]'
                      : feature.accentLight,
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="space-y-1">
                  <h3
                    className={cn(
                      'font-heading text-sm font-bold tracking-tight sm:text-base',
                      isDark ? 'text-[#f2f4f1]' : 'text-[#13294b]',
                    )}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={cn(
                      'text-xs font-medium leading-relaxed sm:text-sm',
                      isDark ? 'text-[#d4d7d2]' : 'text-[#2c476e]',
                    )}
                  >
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
