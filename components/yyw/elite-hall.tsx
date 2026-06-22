import { Crown, ExternalLink, Gem, ShieldCheck, Sparkle, Star, Video } from "lucide-react"
import { SectionHeading } from "./section-heading"
import { AuroraBackground } from "@/components/ui/aurora-background"
import { ELITE_AUDITS, ELITE_BENEFITS, SITE } from "@/lib/yyw-data"

const BENEFIT_ICONS = [Sparkle, Video, Star, ShieldCheck]

export function EliteHall() {
  return (
    <section id="elite" className="relative overflow-hidden px-4 py-24">
      <AuroraBackground
        showRadialGradient={false}
        className="pointer-events-none absolute inset-0 -z-10 block bg-transparent"
      >
        <span className="sr-only" />
      </AuroraBackground>
      {/* exclusive glow accent */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-72 max-w-4xl -translate-y-1/2 rounded-full bg-[oklch(0.82_0.13_85_/_0.08)] blur-[120px]" />

      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="精英殿堂"
          title={
            <span className="bg-gradient-to-r from-[oklch(0.82_0.13_85)] via-foreground to-accent bg-clip-text text-transparent">
              精英成员标准
            </span>
          }
          description="精英殿堂代表着 YYW 的最高竞技水准。达成更严苛的标准，解锁专属定制头像与全方位扶持。"
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {/* Elite standards */}
          <div className="rounded-3xl border border-[oklch(0.82_0.13_85_/_0.3)] bg-[oklch(0.82_0.13_85_/_0.05)] p-8">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[oklch(0.82_0.13_85_/_0.18)] text-[oklch(0.82_0.13_85)]">
                <Crown className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold">精英审核标准</h3>
            </div>
            <div className="mt-6 space-y-3">
              {ELITE_AUDITS.map((a) => (
                <div
                  key={a.game}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-[oklch(0.82_0.13_85_/_0.4)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{a.game}</span>
                    <span className="rounded-md bg-[oklch(0.82_0.13_85_/_0.15)] px-2.5 py-1 text-xs font-semibold text-[oklch(0.85_0.13_85)]">
                      {a.requirement}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{a.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Elite benefits */}
          <div className="rounded-3xl border border-primary/30 bg-primary/5 p-8">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/20 text-accent">
                <Gem className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold">精英专属福利</h3>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {ELITE_BENEFITS.map((b, i) => {
                const Icon = BENEFIT_ICONS[i % BENEFIT_ICONS.length]
                return (
                  <div key={b.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <Icon className="h-5 w-5 text-accent" />
                    <h4 className="mt-3 font-semibold">{b.title}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b.desc}</p>
                  </div>
                )
              })}
            </div>

            <a
              href={SITE.eliteDocUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[oklch(0.82_0.13_85_/_0.5)] bg-[oklch(0.82_0.13_85_/_0.12)] px-6 py-3.5 text-sm font-semibold text-foreground transition-all hover:bg-[oklch(0.82_0.13_85_/_0.22)] hover:shadow-[0_0_30px_-6px_oklch(0.82_0.13_85)]"
            >
              <Crown className="h-4 w-4 text-[oklch(0.85_0.13_85)]" />
              申请精英头像定制
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
