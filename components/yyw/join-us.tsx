import { CheckCircle2, Clock, Copy, Users2, Zap } from "lucide-react"
import { SectionHeading } from "./section-heading"
import { AuroraBackground } from "@/components/ui/aurora-background"
import { ADMIN_SCHEDULES, GAME_AUDITS, SITE, VIBRO_ASSESSMENT } from "@/lib/yyw-data"

export function JoinUs() {
  return (
    <section id="join" className="relative overflow-hidden px-4 py-24">
      <AuroraBackground
        showRadialGradient={false}
        className="pointer-events-none absolute inset-0 -z-10 block bg-transparent"
      >
        <span className="sr-only" />
      </AuroraBackground>
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="加入我们"
          title="审核要求"
          description="选择你擅长的音游，达到对应标准并提交佐证，即可开启 YYW 的审核之旅。每个游戏的要求都清晰透明。"
        />

        {/* Game audit cards */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {GAME_AUDITS.map((a) => (
            <div
              key={a.game}
              className="group rounded-2xl glass p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_8px_40px_-12px_oklch(0.66_0.17_245_/_0.5)]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{a.game}</h3>
                <span className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  审核线
                </span>
              </div>
              <div className="mt-4 flex items-center gap-2 text-accent">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span className="text-sm font-semibold text-foreground">{a.requirement}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a.detail}</p>
            </div>
          ))}
        </div>

        {/* Vibro special assessment */}
        <div className="mt-8 overflow-hidden rounded-3xl glass">
          <div className="grid gap-0 md:grid-cols-5">
            <div className="flex flex-col justify-center gap-3 border-b border-white/10 bg-primary/10 p-8 md:border-b-0 md:border-r md:col-span-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-accent">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold">{VIBRO_ASSESSMENT.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{VIBRO_ASSESSMENT.description}</p>
            </div>
            <ul className="flex flex-col justify-center gap-3 p-8 md:col-span-3">
              {VIBRO_ASSESSMENT.items.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent shadow-[0_0_10px_oklch(0.78_0.14_210)]" />
                  <span className="text-sm leading-relaxed text-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Admin availability schedule */}
        <div className="mt-8 rounded-3xl glass p-8">
          <div className="flex items-center gap-3">
            <Users2 className="h-5 w-5 text-accent" />
            <h3 className="text-xl font-bold">管理员在线排班</h3>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">遇到审核问题？在对应时段联系管理员可获得最快响应。</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ADMIN_SCHEDULES.map((s) => (
              <div
                key={s.name}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors hover:border-primary/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold">{s.name}</span>
                  <span className="rounded-md bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent">
                    {s.platform}
                  </span>
                </div>
                <p className="mt-1 text-sm text-primary">{s.role}</p>
                <div className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {s.time}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-3xl border border-primary/30 bg-primary/10 p-8 text-center md:flex-row md:text-left">
          <div>
            <h3 className="text-xl font-bold">准备好加入了吗？</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              加入审核 QQ 群，提交你的成绩，与 276+ 音游伙伴并肩同行。
            </p>
          </div>
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-xl border border-primary/50 bg-primary/25 px-6 py-3.5 text-sm font-semibold text-foreground shadow-[0_0_30px_-6px_oklch(0.66_0.17_245)] transition-all hover:border-primary hover:bg-primary/35"
          >
            <Copy className="h-4 w-4" />
            加入审核 QQ 群（{SITE.joinQQGroup}）
          </a>
        </div>
      </div>
    </section>
  )
}
