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
    accentDark: 'text-amber-300 bg-amber-300/12 border-amber-300/25',
    accentLight: 'text-[#0b3048] bg-[#b9f12f]/35 border-[#0b3048]/15',
  },
  {
    title: 'Interactive Quizzes',
    description: 'Test your knowledge through topic-wise quizzes, daily challenges and practice tests.',
    icon: Sparkles,
    accentDark: 'text-sky-300 bg-sky-300/12 border-sky-300/25',
    accentLight: 'text-[#0b3048] bg-[#1a6284]/15 border-[#1a6284]/25',
  },
  {
    title: 'Current Affairs',
    description: 'Stay updated with important national and international developments.',
    icon: Newspaper,
    accentDark: 'text-emerald-300 bg-emerald-300/12 border-emerald-300/25',
    accentLight: 'text-[#0b3048] bg-[#b9f12f]/35 border-[#0b3048]/15',
  },
  {
    title: 'Learning Articles',
    description: 'Read informative articles covering science, history, geography, technology and more.',
    icon: BookOpen,
    accentDark: 'text-indigo-300 bg-indigo-300/12 border-indigo-300/25',
    accentLight: 'text-[#0b3048] bg-[#1a6284]/15 border-[#1a6284]/25',
  },
  {
    title: 'Daily Facts',
    description: 'Discover interesting facts and learn something new every day.',
    icon: Globe2,
    accentDark: 'text-amber-200 bg-amber-200/12 border-amber-200/25',
    accentLight: 'text-[#0b3048] bg-[#b9f12f]/35 border-[#0b3048]/15',
  },
  {
    title: 'Progress Tracking',
    description: 'Track your quiz performance, learning activity, bookmarks and personal progress locally.',
    icon: TrendingUp,
    accentDark: 'text-cyan-300 bg-cyan-300/12 border-cyan-300/25',
    accentLight: 'text-[#0b3048] bg-[#1a6284]/15 border-[#1a6284]/25',
  },
  {
    title: 'Topic Exploration',
    description: 'Explore organized categories and subtopics with easy navigation.',
    icon: Compass,
    accentDark: 'text-purple-300 bg-purple-300/12 border-purple-300/25',
    accentLight: 'text-[#0b3048] bg-[#b9f12f]/35 border-[#0b3048]/15',
  },
  {
    title: 'Search and Discovery',
    description: 'Quickly find educational topics, articles, facts and learning resources.',
    icon: Search,
    accentDark: 'text-amber-300 bg-amber-300/12 border-amber-300/25',
    accentLight: 'text-[#0b3048] bg-[#1a6284]/15 border-[#1a6284]/25',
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
        isDark ? 'text-stone-100' : 'text-[#072031]',
      )}
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-7 max-w-2xl space-y-2 text-center"
        >
          <p
            className={cn(
              'text-[11px] font-bold uppercase tracking-[0.16em]',
              isDark ? 'text-amber-300/90' : 'text-[#0b3048]',
            )}
          >
            Platform Highlights
          </p>
          <h2
            id="whats-included-heading"
            className={cn(
              'font-heading text-2xl font-extrabold tracking-tight sm:text-3xl',
              isDark ? 'text-white' : 'text-[#072031]',
            )}
          >
            What&apos;s Included in KnowSphere?
          </h2>
          <p
            className={cn(
              'text-sm font-medium leading-relaxed',
              isDark ? 'text-stone-300/85' : 'text-[#12384e]',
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
                  'flex h-full flex-col gap-3 rounded-2xl border p-4 sm:p-5 select-none',
                  isDark
                    ? 'border-white/[0.16] bg-[#0a1019]/58 shadow-[0_8px_24px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-sm'
                    : 'border-[#0b3048]/24 bg-white/[0.52] shadow-[0_10px_28px_rgba(11,48,72,0.11),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-sm',
                )}
              >
                <span
                  className={cn(
                    'inline-flex h-10 w-10 items-center justify-center rounded-xl border',
                    isDark ? feature.accentDark : feature.accentLight,
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="space-y-1">
                  <h3
                    className={cn(
                      'font-heading text-sm font-bold tracking-tight sm:text-base',
                      isDark ? 'text-white' : 'text-[#072031]',
                    )}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={cn(
                      'text-xs font-medium leading-relaxed sm:text-sm',
                      isDark ? 'text-stone-300/80' : 'text-[#13394f]',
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
