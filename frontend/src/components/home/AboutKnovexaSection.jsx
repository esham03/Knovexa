import { motion } from 'motion/react'
import { useTheme } from '../../hooks'
import { cn } from '../../utils/cn'

export function AboutKnovexaSection() {
  const { isDark } = useTheme()

  return (
    <section
      id="about-knovexa"
      aria-labelledby="about-knovexa-heading"
      className={cn(
        'relative w-full py-10 sm:py-12 transition-colors duration-300',
        isDark ? 'text-[#f2f4f1]' : 'text-[#13294b]',
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-[1440px] space-y-6 px-4 sm:px-6 lg:px-10"
      >
        <div
          className={cn(
            'mx-auto max-w-3xl space-y-2 rounded-2xl border px-6 py-4 text-center',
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
            Our Story
          </p>
          <h2
            id="about-knovexa-heading"
            className={cn(
              'font-heading text-2xl font-extrabold tracking-tight sm:text-3xl',
              isDark ? 'text-[#f2f4f1]' : 'text-[#13294b]',
            )}
          >
            About KNOVEXA
          </h2>
          <p
            className={cn(
              'mx-auto max-w-3xl text-sm font-medium leading-relaxed',
              isDark ? 'text-[#d4d7d2]' : 'text-[#2c476e]',
            )}
          >
            KNOVEXA is a general knowledge learning platform designed to make
            discovering information engaging, accessible and enjoyable. It brings
            together educational topics, informative articles, interactive quizzes,
            daily facts and current affairs in one place.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div
            className={cn(
              'rounded-2xl border p-4 sm:p-5',
              isDark
                ? 'border-[#f2f4f1]/16 bg-[#191b1f]/86 shadow-[0_8px_24px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(242,244,241,0.16)]'
                : 'border-[#1a3b6e]/18 bg-white/78 shadow-[0_10px_28px_rgba(26,59,110,0.09),inset_0_1px_1px_rgba(255,255,255,0.95)]',
            )}
          >
            <p
              className={cn(
                'font-heading text-sm font-bold',
                isDark ? 'text-[#ffc928]' : 'text-[#13294b]',
              )}
            >
              Our Mission
            </p>
            <p
              className={cn(
                'mt-1.5 text-xs font-medium leading-relaxed sm:text-sm',
                isDark ? 'text-[#d4d7d2]' : 'text-[#2c476e]',
              )}
            >
              To make learning a daily habit by providing an engaging platform where
              everyone can explore knowledge, test their understanding and discover
              something new.
            </p>
          </div>

          <div
            className={cn(
              'rounded-2xl border p-4 sm:p-5',
              isDark
                ? 'border-[#f2f4f1]/16 bg-[#191b1f]/86 shadow-[0_8px_24px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(242,244,241,0.16)]'
                : 'border-[#1a3b6e]/18 bg-white/78 shadow-[0_10px_28px_rgba(26,59,110,0.09),inset_0_1px_1px_rgba(255,255,255,0.95)]',
            )}
          >
            <p
              className={cn(
                'font-heading text-sm font-bold',
                isDark ? 'text-[#ffc928]' : 'text-[#13294b]',
              )}
            >
              Our Vision
            </p>
            <p
              className={cn(
                'mt-1.5 text-xs font-medium leading-relaxed sm:text-sm',
                isDark ? 'text-[#d4d7d2]' : 'text-[#2c476e]',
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
