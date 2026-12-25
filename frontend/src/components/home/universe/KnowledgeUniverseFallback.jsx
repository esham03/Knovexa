export function KnowledgeUniverseFallback({ isDark = true }) {
  if (!isDark) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 54%, rgba(185, 241, 47, 0.14) 0%, rgba(26, 98, 132, 0.12) 42%, rgba(242, 240, 233, 0.96) 80%)',
          }}
        />
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 56%, rgba(245, 198, 98, 0.20) 0%, rgba(18, 24, 38, 0.55) 38%, rgba(5, 7, 11, 0.98) 78%)',
        }}
      />
      <div
        className="absolute left-1/2 top-[52%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 206, 108, 0.26) 0%, rgba(255, 180, 68, 0.08) 52%, transparent 74%)',
        }}
      />
    </div>
  )
}
