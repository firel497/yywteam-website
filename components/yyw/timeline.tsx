import { SectionHeading } from "./section-heading"
import { TIMELINE_EVENTS } from "@/lib/yyw-data"

export function Timeline() {
  return (
    <section id="timeline" className="relative px-4 py-24">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          eyebrow="战队大事记"
          title="节奏轨迹"
          description="每一个里程碑，都是一记精准命中的节拍。回顾 YYW 的成长，展望即将到来的联合赛事。"
        />

        <div className="relative mt-14 pl-8 sm:pl-0">
          {/* vertical line */}
          <div className="absolute left-3 top-2 bottom-2 w-px bg-gradient-to-b from-primary/60 via-accent/40 to-transparent sm:left-1/2 sm:-translate-x-1/2" />

          <ol className="space-y-10">
            {TIMELINE_EVENTS.map((e, i) => {
              const left = i % 2 === 0
              return (
                <li key={e.title} className="relative sm:grid sm:grid-cols-2 sm:gap-8">
                  {/* node (glowing hit-note) */}
                  <span
                    className={`absolute left-3 top-3 z-10 flex h-5 w-5 -translate-x-1/2 items-center justify-center sm:left-1/2 ${
                      e.upcoming ? "" : ""
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 rotate-45 rounded-[3px] ${
                        e.upcoming
                          ? "bg-[oklch(0.82_0.13_85)] shadow-[0_0_16px_oklch(0.82_0.13_85)]"
                          : "bg-accent shadow-[0_0_16px_oklch(0.78_0.14_210)]"
                      } ${e.upcoming ? "animate-pulse" : ""}`}
                    />
                  </span>

                  {/* card */}
                  <div
                    className={`ml-8 sm:ml-0 ${
                      left ? "sm:col-start-1 sm:text-right" : "sm:col-start-2"
                    }`}
                  >
                    <div className="rounded-2xl glass p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30">
                      <div
                        className={`flex items-center gap-2 ${left ? "sm:justify-end" : ""}`}
                      >
                        <span className="text-sm font-mono font-semibold text-accent">{e.date}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            e.upcoming
                              ? "border border-[oklch(0.82_0.13_85_/_0.4)] bg-[oklch(0.82_0.13_85_/_0.12)] text-[oklch(0.85_0.13_85)]"
                              : "border border-primary/30 bg-primary/10 text-primary"
                          }`}
                        >
                          {e.tag}
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-bold">{e.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{e.desc}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
