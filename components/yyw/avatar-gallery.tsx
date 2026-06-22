"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { X, ZoomIn } from "lucide-react"
import { SectionHeading } from "./section-heading"
import { AVATAR_TEMPLATES } from "@/lib/yyw-data"

type Selected = { img: string; name: string; version: string } | null

export function AvatarGallery() {
  const [active, setActive] = useState(0)
  const [selected, setSelected] = useState<Selected>(null)

  const current = AVATAR_TEMPLATES[active]

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null)
    }
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [selected])

  return (
    <section id="gallery" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="头像画廊"
          title="精英专属头像演进"
          description="从 v1.0 到 v3.0 —— 见证 YYW 专属头像设计的迭代进化。点击任意头像，进入全屏鉴赏。"
        />

        {/* Tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {AVATAR_TEMPLATES.map((t, i) => (
            <button
              key={t.version}
              type="button"
              onClick={() => setActive(i)}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                i === active
                  ? "border border-primary/60 bg-primary/20 text-foreground shadow-[0_0_24px_-6px_oklch(0.66_0.17_245)]"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.version}
              <span className="ml-2 hidden text-xs font-normal opacity-70 sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {current.avatars.map((a) => (
            <button
              key={a.img}
              type="button"
              onClick={() => setSelected({ ...a, version: current.version })}
              className="group relative overflow-hidden rounded-3xl glass text-left transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
            >
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={a.img || "/placeholder.svg"}
                  alt={`${current.version} 代表头像 · ${a.name}`}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                <div className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full glass opacity-0 transition-opacity group-hover:opacity-100">
                  <ZoomIn className="h-4 w-4 text-accent" />
                </div>
              </div>
              <div className="flex items-center justify-between p-4">
                <span className="font-semibold">{a.name}</span>
                <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {current.version}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {selected && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-background/85 p-4 backdrop-blur-md"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.name} 头像鉴赏`}
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full glass text-foreground transition-colors hover:bg-white/10"
            aria-label="关闭"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="relative w-full max-w-lg overflow-hidden rounded-3xl glass animate-pulse-glow"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-square">
              <Image
                src={selected.img || "/placeholder.svg"}
                alt={`${selected.name} 高清头像`}
                fill
                sizes="(max-width: 640px) 100vw, 512px"
                className="object-cover"
              />
            </div>
            <div className="flex items-center justify-between p-5">
              <div>
                <p className="text-lg font-bold">{selected.name}</p>
                <p className="text-sm text-muted-foreground">专属定制设计</p>
              </div>
              <span className="rounded-lg border border-primary/40 bg-primary/15 px-3 py-1.5 text-sm font-semibold text-primary">
                {selected.version}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
