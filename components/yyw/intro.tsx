import { Gamepad2, Heart, Trophy, Users } from "lucide-react"
import { SectionHeading } from "./section-heading"
import { STATS } from "@/lib/yyw-data"

const ICONS = [Trophy, Users, Gamepad2, Heart]

export function Intro() {
  return (
    <section id="about" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="关于战队"
          title={<span className="text-balance">集结 13+ 主流音游的跨平台竞技先锋</span>}
          description="Youthful Yonder Wonders 由一群对音游怀抱纯粹热爱的玩家组成。我们跨越平台与游戏的边界，以严谨的审核体系、活跃的社区氛围与持续的赛事联动，打造属于音游人的竞技与归属之地。"
        />

        {/* Philosophy + anniversary */}
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl glass p-8 lg:col-span-2">
            <h3 className="text-xl font-semibold">战队理念</h3>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              我们相信，节拍之中藏着热爱，准度之间见证成长。YYW
              不只是一支竞技战队，更是一个让每位音游人都能找到伙伴、突破自我的舞台。从新人审核到精英殿堂，我们为每一种热爱提供清晰的进阶之路。
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Phigros", "Maimai", "Arcaea", "Chunithm", "Malody", "osu!", "Cytus II", "Rotaeno", "Lanota"].map(
                (g) => (
                  <span
                    key={g}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground"
                  >
                    {g}
                  </span>
                ),
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-3xl glass p-8 text-center">
            <span className="text-sm font-medium uppercase tracking-widest text-accent">Anniversary</span>
            <div className="mt-2 text-6xl font-bold text-glow">1</div>
            <p className="mt-2 text-lg font-semibold">周年荣耀</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              一年成长，276+ 成员同行，跨越 13+ 音游平台，共谱节奏华章。
            </p>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((s, i) => {
            const Icon = ICONS[i % ICONS.length]
            return (
              <div
                key={s.label}
                className="group rounded-2xl glass p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30"
              >
                <Icon className="h-6 w-6 text-accent transition-transform group-hover:scale-110" />
                <div className="mt-4 flex items-end gap-1">
                  <span className="text-4xl font-bold text-glow-cyan">{s.value}</span>
                  <span className="mb-1 text-lg font-semibold text-primary">{s.suffix}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
