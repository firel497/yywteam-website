// Decorative deep-space background. Deterministic star positions avoid hydration mismatch.

const STARS = Array.from({ length: 70 }, (_, i) => {
  // simple deterministic pseudo-random
  const a = Math.sin(i * 12.9898) * 43758.5453
  const b = Math.sin(i * 78.233) * 12543.2351
  const c = Math.sin(i * 4.1357) * 9281.123
  const frac = (n: number) => n - Math.floor(n)
  return {
    top: frac(a) * 100,
    left: frac(b) * 100,
    size: 1 + frac(c) * 2,
    delay: frac(a + b) * 5,
    duration: 3 + frac(c) * 4,
  }
})

export function CosmicBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_oklch(0.22_0.04_265)_0%,_oklch(0.16_0.02_265)_45%,_oklch(0.12_0.02_270)_100%)]" />
      {/* glow orbs */}
      <div className="absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      <div className="absolute top-1/3 -left-24 h-[360px] w-[360px] rounded-full bg-cyan/10 blur-[120px]" />
      <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-primary/10 blur-[130px]" />
      {/* grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(1_0_0_/_3%)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0_/_3%)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      {/* stars */}
      {STARS.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  )
}
