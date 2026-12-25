import { motion } from 'motion/react'
import { useTheme } from '../../hooks'
import { cn } from '../../utils/cn'

export function AboutKnowSphereSection() {
  const { isDark } = useTheme()

  return (
    <section
      id="about-knowsphere"
      aria-labelledby="about-knowsphere-heading"
      className={cn(
        'relative w-full border-t py-10 sm:py-12 transition-colors duration-300',
        isDark
          ? 'border-white/[0.1] text-stone-100'
          : 'border-[#0b3048]/18 text-[#072031]',
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-[1440px] space-y-6 px-4 sm:px-6 lg:px-10"
      >
        <div className="space-y-2 text-center">
          <p
            className={cn(
              'text-[11px] font-bold uppercase tracking-[0.16em]',
              isDark ? 'text-amber-300/90' : 'text-[#0b3048]',
            )}
          >
            Our Story
          </p>
          <h2
            id="about-knowsphere-heading"
            className={cn(
              'font-heading text-2xl font-extrabold tracking-tight sm:text-3xl',
              isDark ? 'text-white' : 'text-[#072031]',
            )}
          >
            About KnowSphere
          </h2>
          <p
            className={cn(
              'mx-auto max-w-3xl text-sm font-medium leading-relaxed',
              isDark ? 'text-stone-300/85' : 'text-[#12384e]',
            )}
          >
            KnowSphere is a general knowledge learning platform designed to make
            discovering information engaging, accessible and enjoyable. It brings
            together educational topics, informative articles, interactive quizzes,
            daily facts and current affairs in one place.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div
            className={cn(
              'rounded-2xl border p-4 sm:p-5 backdrop-blur-sm',
              isDark
                ? 'border-white/[0.16] bg-[#0a1019]/58 shadow-[0_8px_24px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'border-[#0b3048]/24 bg-white/[0.52] shadow-[0_10px_28px_rgba(11,48,72,0.11),inset_0_1px_1px_rgba(255,255,255,0.95)]',
            )}
          >
            <p
              className={cn(
                'font-heading text-sm font-bold',
                isDark ? 'text-amber-300' : 'text-[#072031]',
              )}
            >
              Our Mission
            </p>
            <p
              className={cn(
                'mt-1.5 text-xs font-medium leading-relaxed sm:text-sm',
                isDark ? 'text-stone-200/90' : 'text-[#0f3045]',
              )}
            >
              To make learning a daily habit by providing an engaging platform where
              everyone can explore knowledge, test their understanding and discover
              something new.
            </p>
          </div>

          <div
            className={cn(
              'rounded-2xl border p-4 sm:p-5 backdrop-blur-sm',
              isDark
                ? 'border-white/[0.16] bg-[#0a1019]/58 shadow-[0_8px_24px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'border-[#0b3048]/24 bg-white/[0.52] shadow-[0_10px_28px_rgba(11,48,72,0.11),inset_0_1px_1px_rgba(255,255,255,0.95)]',
            )}
          >
            <p
              className={cn(
                'font-heading text-sm font-bold',
                isDark ? 'text-amber-300' : 'text-[#072031]',
              )}
            >
              Our Vision
            </p>
            <p
              className={cn(
                'mt-1.5 text-xs font-medium leading-relaxed sm:text-sm',
                isDark ? 'text-stone-200/90' : 'text-[#0f3045]',
              )}
            >
              To create an accessible knowledge universe that encourages curiosity,
              continuous learning and a deeper understanding of the world.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
