import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  Globe2,
  Info,
  Landmark,
  Loader2,
  Moon,
  Newspaper,
  Search,
  Sparkles,
  Sun,
  Trophy,
  X,
} from 'lucide-react'

const SWATCHES = [
  { name: 'Primary Navy', hex: '#183B66', role: 'Headings, actions, nav' },
  { name: 'Secondary Blue', hex: '#4D8DCE', role: 'Links, focus, accents' },
  { name: 'Accent Orange', hex: '#F59E0B', role: 'Highlights, daily CTA' },
  { name: 'Main Background', hex: '#F7F9FC', role: 'Light canvas base' },
  { name: 'Surface White', hex: '#FFFFFF', role: 'Cards & inputs' },
  { name: 'Subtle Surface', hex: '#F0F4F9', role: 'Tinted sections' },
  { name: 'Success', hex: '#16A34A', role: 'Correct, published' },
  { name: 'Warning', hex: '#D97706', role: 'Medium, review' },
  { name: 'Error', hex: '#DC2626', role: 'Errors, incorrect' },
  { name: 'Info', hex: '#2563EB', role: 'Notices, sources' },
]

const SAMPLE_CATEGORIES = [
  {
    name: 'Indian Polity',
    meta: '12 Topics • 45 MCQs',
    icon: Landmark,
    tint: 'from-[#183B66]/20 to-[#4D8DCE]/25',
  },
  {
    name: 'Space & Astronomy',
    meta: '9 Topics • 38 MCQs',
    icon: Globe2,
    tint: 'from-[#4D8DCE]/25 to-[#183B66]/20',
  },
  {
    name: 'Science & Tech',
    meta: '14 Topics • 60 MCQs',
    icon: FlaskConical,
    tint: 'from-[#2563EB]/20 to-[#4D8DCE]/25',
  },
  {
    name: 'Awards & Honours',
    meta: '8 Topics • 32 MCQs',
    icon: Trophy,
    tint: 'from-[#F59E0B]/25 to-[#D97706]/15',
  },
]

const SEARCH_ITEMS = [
  { label: 'Indian Polity — Fundamental Rights & Constitution', type: 'Article' },
  { label: 'ISRO Chandrayaan-3 Mission Overview', type: 'Article' },
  { label: 'Indian Geography — Major River Systems', type: 'Category' },
  { label: 'Daily GK Quiz — Mixed Difficulty', type: 'Quiz' },
  { label: 'National Current Affairs — December 2026', type: 'Current Affairs' },
]

function KnowSphereMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="10" fill="#183B66" />
      <circle cx="18" cy="18" r="8.5" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="1.6" />
      <ellipse
        cx="18"
        cy="18"
        rx="13"
        ry="5.2"
        transform="rotate(-24 18 18)"
        stroke="#4D8DCE"
        strokeWidth="1.6"
      />
      <circle cx="27.2" cy="13.8" r="2.6" fill="#F59E0B" />
    </svg>
  )
}

function TiltGlassCard({ children, className = '' }) {
  const ref = useRef(null)
  const [transform, setTransform] = useState('')
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false })

  const handleMove = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    const rx = (0.5 - py) * 9
    const ry = (px - 0.5) * 9
    setTransform(`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`)
    setSpot({ x: px * 100, y: py * 100, active: true })
  }

  const handleLeave = () => {
    setTransform('')
    setSpot((prev) => ({ ...prev, active: false }))
  }

  return (
    <div className="ks-perspective">
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          transform: transform || 'rotateX(0deg) rotateY(0deg) translateY(0px)',
          transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative overflow-hidden rounded-[18px] ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.38), transparent 60%)`,
          }}
        />
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  )
}

export default function DesignSystemPreview() {
  const [theme, setTheme] = useState('light')
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('Overview')
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setModalOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const filteredSearch = query.trim()
    ? SEARCH_ITEMS.filter((item) =>
        item.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : SEARCH_ITEMS.slice(0, 3)

  const handleHeroMove = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 14
    const y = (0.5 - (event.clientY - rect.top) / rect.height) * 14
    setHeroTilt({ x, y })
  }

  return (
    <div
      data-theme={theme}
      className="ks-ambient-canvas min-h-screen text-[var(--ks-text)]"
    >
      {/* 1. Clear Liquid Glass Floating Navigation */}
      <header className="sticky top-3 z-40 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Design system preview navigation"
          className="glass-clear flex h-[68px] items-center justify-between gap-4 rounded-2xl px-4 sm:px-6"
        >
          <div className="flex items-center gap-3">
            <KnowSphereMark />
            <div className="leading-tight">
              <span className="font-heading block text-base font-bold tracking-tight">
                KnowSphere
              </span>
              <span className="hidden text-[11px] text-[var(--ks-text-muted)] sm:block">
                Phase 3 Design System Preview
              </span>
            </div>
          </div>

          <div className="hidden items-center gap-1 md:flex">
            {['Overview', 'Materials', 'Components', 'Motion'].map((item) => {
              const active = activeNav === item
              return (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  onClick={() => setActiveNav(item)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-[#183B66] text-white shadow-sm'
                      : 'text-[var(--ks-text-secondary)] hover:bg-[#4D8DCE]/12'
                  }`}
                >
                  {item}
                </a>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={`Switch to ${theme === 'light' ? 'dark smoked glass' : 'light liquid glass'} theme`}
              className="glass-frosted inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition hover:scale-[1.03]"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-4 w-4 text-[#183B66]" aria-hidden="true" />
                  <span className="hidden sm:inline">Smoked Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                  <span className="hidden sm:inline">Liquid Light</span>
                </>
              )}
            </button>
            <Link
              to="/"
              aria-label="Back to home"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--ks-border)] px-3.5 text-xs font-semibold text-[var(--ks-text-secondary)] transition hover:bg-[#4D8DCE]/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Back Home</span>
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
        {/* 4. 3D Hero Composition (CSS 3D — No heavy WebGL required) */}
        <section
          id="overview"
          onMouseMove={handleHeroMove}
          onMouseLeave={() => setHeroTilt({ x: 0, y: 0 })}
          className="glass-crystal relative overflow-hidden rounded-[28px] p-7 sm:p-10 lg:p-14"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/35 bg-[#FEF3C7] px-3.5 py-1 text-xs font-semibold text-[#92400E]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Liquid Clear Glass + 3D Depth System
              </span>
              <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.12]">
                Learn Something New{' '}
                <span className="text-[#4D8DCE]">Every Day.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[var(--ks-text-secondary)]">
                An isolated preview demonstrating KnowSphere&apos;s four liquid glass
                materials, 3D knowledge composition, typography, controls, light/dark
                themes, and fluid motion tokens — alongside the Phase 4 application shell
                at <span className="font-mono text-sm">/</span>.
              </p>

              {/* 7. Interactive Search */}
              <div className="relative max-w-lg">
                <div className="glass-frosted flex items-center gap-3 rounded-2xl px-4 py-3">
                  <Search className="h-4 w-4 shrink-0 text-[#4D8DCE]" aria-hidden="true" />
                  <input
                    id="preview-search-input"
                    name="previewSearch"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Try searching: Polity, ISRO, Quiz..."
                    aria-label="Preview search input"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--ks-text-muted)]"
                  />
                </div>
                {query.trim().length > 0 && (
                  <div className="glass-frosted absolute left-0 right-0 top-[calc(100%+8px)] z-20 rounded-2xl p-2">
                    {filteredSearch.length > 0 ? (
                      filteredSearch.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm transition hover:bg-[#4D8DCE]/12"
                        >
                          <span>{item.label}</span>
                          <span className="rounded-full bg-[#4D8DCE]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#4D8DCE]">
                            {item.type}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="px-3 py-2 text-sm text-[var(--ks-text-muted)]">
                        No sample items match &ldquo;{query}&rdquo;.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#183B66] px-5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#122D4E]"
                >
                  Open Glass Modal
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#materials"
                  className="glass-frosted inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold transition hover:-translate-y-0.5"
                >
                  Explore Materials
                </a>
              </div>
            </div>

            {/* 3D Layered Knowledge Sphere */}
            <div className="ks-perspective relative flex h-72 items-center justify-center sm:h-80 lg:col-span-5">
              <div
                style={{
                  transform: `rotateX(${heroTilt.y}deg) rotateY(${heroTilt.x}deg)`,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="ks-preserve-3d relative flex h-64 w-64 items-center justify-center"
              >
                {/* Ambient glow */}
                <div
                  aria-hidden="true"
                  className="h-48 w-48 rounded-full bg-gradient-to-tr from-[#183B66]/35 via-[#4D8DCE]/30 to-[#F59E0B]/25 blur-2xl"
                />
                {/* Orbital rings */}
                <div
                  aria-hidden="true"
                  className="ks-orbit-spin absolute h-56 w-56 rounded-full border border-[#4D8DCE]/50"
                />
                <div
                  aria-hidden="true"
                  className="ks-orbit-spin-reverse absolute h-48 w-48 rounded-full border border-[#F59E0B]/45"
                />
                {/* Central crystal sphere */}
                <div
                  aria-hidden="true"
                  className="glass-crystal absolute flex h-32 w-32 items-center justify-center rounded-full shadow-2xl"
                >
                  <div className="h-24 w-24 rounded-full bg-gradient-to-br from-white/75 via-[#4D8DCE]/35 to-[#183B66]/70 shadow-inner" />
                </div>
                {/* Floating satellite chips */}
                <div className="glass-frosted ks-float-slow absolute -left-4 top-5 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold shadow-md">
                  <BookOpen className="h-3.5 w-3.5 text-[#183B66]" aria-hidden="true" />
                  50+ Guides
                </div>
                <div className="glass-smoked ks-float-delayed absolute -right-4 bottom-6 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold">
                  <Award className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                  Daily Quiz
                </div>
                <div className="glass-clear ks-float-slow absolute right-2 top-0 flex h-10 w-10 items-center justify-center rounded-full">
                  <Compass className="h-4 w-4 text-[#4D8DCE]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2 & 3. Liquid Glass Materials Showcase */}
        <section id="materials" className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4D8DCE]">
              Material Architecture
            </p>
            <h2 className="font-heading mt-1 text-2xl font-bold sm:text-3xl">
              Four Calibrated Glass Tiers
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div className="glass-clear rounded-2xl p-6">
              <span className="rounded-full bg-[#4D8DCE]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#4D8DCE]">
                Tier 1
              </span>
              <h3 className="font-heading mt-3 text-lg font-semibold">Clear Glass</h3>
              <p className="mt-1.5 text-sm text-[var(--ks-text-secondary)]">
                High-transparency floating navbar, search triggers, and subtle icon pills.
              </p>
            </div>
            <div className="glass-frosted rounded-2xl p-6">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  theme === 'dark'
                    ? 'bg-[#4D8DCE]/25 text-sky-200'
                    : 'bg-[#183B66]/12 text-[#183B66]'
                }`}
              >
                Tier 2
              </span>
              <h3 className="font-heading mt-3 text-lg font-semibold">Frosted Glass</h3>
              <p className="mt-1.5 text-sm text-[var(--ks-text-secondary)]">
                Balanced readability for article cards, quiz cards, filters, and forms.
              </p>
            </div>
            <div className="glass-smoked rounded-2xl p-6">
              <span className="rounded-full bg-[#F59E0B]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#F59E0B]">
                Tier 3
              </span>
              <h3 className="font-heading mt-3 text-lg font-semibold">Smoked Glass</h3>
              <p className="mt-1.5 text-sm text-slate-300">
                High-contrast dark floating panels, modals, spotlights, and Dark theme base.
              </p>
            </div>
            <div className="glass-crystal rounded-2xl p-6">
              <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                Tier 4
              </span>
              <h3 className="font-heading mt-3 text-lg font-semibold">Crystal Glass</h3>
              <p className="mt-1.5 text-sm text-[var(--ks-text-secondary)]">
                Edge-lit specular surfaces reserved for hero modules and featured highlights.
              </p>
            </div>
          </div>

          {/* Color Palette Swatches */}
          <div className="glass-frosted rounded-2xl p-6">
            <h3 className="font-heading text-base font-semibold">Approved Brand & Semantic Tokens</h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className="rounded-xl border border-[var(--ks-border)] bg-[var(--ks-surface)]/80 p-2.5"
                >
                  <div
                    className="h-11 rounded-lg border border-black/5"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <p className="mt-2 text-xs font-semibold">{swatch.name}</p>
                  <p className="font-mono text-[11px] text-[var(--ks-text-muted)]">
                    {swatch.hex}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Animated 3D Category Cards */}
        <section id="components" className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4D8DCE]">
              3D Perspective Tilt + Specular Sheen
            </p>
            <h2 className="font-heading mt-1 text-2xl font-bold sm:text-3xl">
              Interactive Category Cards
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_CATEGORIES.map((category) => {
              const Icon = category.icon
              return (
                <TiltGlassCard key={category.name} className="glass-frosted p-6">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${category.tint} border border-white/50 shadow-sm`}
                  >
                    <Icon className="h-6 w-6 text-[#183B66]" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading mt-4 text-lg font-semibold">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[var(--ks-text-muted)]">
                    {category.meta}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#4D8DCE]">
                    Explore topic <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </TiltGlassCard>
              )
            })}
          </div>
        </section>

        {/* 6 & 10. Buttons, Inputs, Alerts, Progress & Skeletons */}
        <section id="motion" className="grid gap-6 lg:grid-cols-12">
          <div className="glass-frosted space-y-5 rounded-2xl p-6 lg:col-span-6">
            <h3 className="font-heading text-lg font-semibold">Premium Button Variants</h3>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="h-10 cursor-pointer rounded-xl bg-[#183B66] px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#122D4E]"
              >
                Primary
              </button>
              <button
                type="button"
                className="h-10 cursor-pointer rounded-xl bg-[#F59E0B] px-4 text-sm font-semibold text-[#172033] transition hover:-translate-y-0.5 hover:bg-[#D97706] hover:text-white"
              >
                Accent CTA
              </button>
              <button
                type="button"
                className="h-10 cursor-pointer rounded-xl border border-[#183B66]/30 bg-transparent px-4 text-sm font-semibold text-[var(--ks-text)] transition hover:bg-[#183B66]/8"
              >
                Outline
              </button>
              <button
                type="button"
                className="h-10 cursor-pointer rounded-xl px-4 text-sm font-semibold text-[#4D8DCE] transition hover:bg-[#4D8DCE]/12"
              >
                Ghost
              </button>
              <button
                type="button"
                className="h-10 cursor-pointer rounded-xl bg-[#DC2626] px-4 text-sm font-semibold text-white transition hover:bg-[#B91C1C]"
              >
                Danger
              </button>
              <button
                type="button"
                disabled
                className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-xl bg-[#183B66]/45 px-4 text-sm font-semibold text-white"
              >
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Loading
              </button>
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-semibold">Progress & Quiz States</h4>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#4D8DCE]/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#183B66] via-[#4D8DCE] to-[#F59E0B]"
                  style={{ width: '68%' }}
                />
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-[#15803D]">Easy</span>
                <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-[#92400E]">Medium</span>
                <span className="rounded-full bg-[#FEE2E2] px-3 py-1 text-[#B91C1C]">Hard</span>
                <span className="rounded-full bg-[#DBEAFE] px-3 py-1 text-[#1D4ED8]">
                  Current Affairs
                </span>
              </div>
            </div>
          </div>

          <div className="glass-frosted space-y-4 rounded-2xl p-6 lg:col-span-6">
            <h3 className="font-heading text-lg font-semibold">Alerts & Loading Skeletons</h3>
            <div className="flex items-start gap-2.5 rounded-xl border border-[#16A34A]/25 bg-[#DCFCE7]/85 p-3 text-xs text-[#14532D]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Success: Answer saved securely on the server.</span>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-[#2563EB]/25 bg-[#DBEAFE]/85 p-3 text-xs text-[#1E3A8A]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Info: All current-affairs briefs require a date and credible source.</span>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-[#DC2626]/25 bg-[#FEE2E2]/85 p-3 text-xs text-[#7F1D1D]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Error: Never rely on color alone — pair alerts with icons & labels.</span>
            </div>

            <div className="space-y-2 pt-2" aria-label="Loading skeleton demonstration">
              <div className="ks-shimmer h-3.5 w-2/5 rounded-full" />
              <div className="ks-shimmer h-3 w-full rounded-full" />
              <div className="ks-shimmer h-3 w-4/5 rounded-full" />
            </div>
          </div>
        </section>

        {/* Footer note */}
        <footer className="glass-clear flex flex-wrap items-center justify-between gap-3 rounded-2xl px-6 py-4 text-xs text-[var(--ks-text-muted)]">
          <div className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-[#4D8DCE]" aria-hidden="true" />
            <span>Isolated design-system preview — application shell lives at /</span>
          </div>
          <span>Reduced-motion & touch fallbacks active</span>
        </footer>
      </main>

      {/* 8. Glass Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ks-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1628]/55 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="glass-smoked relative w-full max-w-md rounded-3xl p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/20 px-3 py-1 text-xs font-semibold text-[#F59E0B]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Smoked Glass Dialog
            </span>
            <h3 id="ks-modal-title" className="font-heading mt-4 text-xl font-bold text-white">
              Quiz Submission Confirmation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              This preview demonstrates KnowSphere&apos;s high-contrast smoked glass
              modal surface, backdrop blur, Escape-key close, and accessible dialog
              semantics.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-10 cursor-pointer rounded-xl border border-white/20 px-4 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-10 cursor-pointer rounded-xl bg-[#F59E0B] px-4 text-sm font-semibold text-[#172033] transition hover:bg-[#D97706] hover:text-white"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
