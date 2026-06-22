import { ArrowUpRight, MessageCircle, Music2, PlaySquare, Tv } from "lucide-react"
import { SectionHeading } from "./section-heading"
import { CONTACTS, SITE } from "@/lib/yyw-data"

const ICON_MAP = {
  bilibili: Tv,
  douyin: Music2,
  qq: MessageCircle,
  default: PlaySquare,
} as const

export function Contact() {
  return (
    <section id="contact" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="联系我们"
          title="频道与社群"
          description="关注官方频道，追踪赛事动态；或直接联系队长，加入我们的节奏世界。"
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACTS.map((c) => {
            const Icon = ICON_MAP[c.icon as keyof typeof ICON_MAP] ?? ICON_MAP.default
            return (
              <a
                key={c.label}
                href={c.url}
                target={c.url.startsWith("#") ? undefined : "_blank"}
                rel={c.url.startsWith("#") ? undefined : "noopener noreferrer"}
                className="group relative overflow-hidden rounded-3xl glass p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_12px_44px_-16px_oklch(0.66_0.17_245_/_0.7)]"
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-accent transition-all group-hover:bg-primary/25 group-hover:shadow-[0_0_22px_-4px_oklch(0.78_0.14_210)]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </div>
                <h3 className="mt-5 font-semibold">{c.label}</h3>
                <p className="mt-1 text-sm font-medium text-primary">{c.handle}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.desc}</p>
              </a>
            )
          })}
        </div>

        {/* Footer */}
        <footer className="mt-20 border-t border-white/10 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-lg font-bold text-glow">{SITE.name}</p>
              <p className="text-sm text-muted-foreground">
                {SITE.fullName} · {SITE.cnName}
              </p>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {SITE.tagline}
              <br className="hidden sm:block" />
              © {new Date().getFullYear()} {SITE.name} Rhythm Game Team. 节拍永不止息。
            </p>
          </div>
        </footer>
      </div>
    </section>
  )
}
