"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { ArrowRight, Play, Sparkles } from "lucide-react"
import { AuroraBackground } from "@/components/ui/aurora-background"
import { SITE } from "@/lib/yyw-data"

export function Hero() {
  return (
    <section id="top" className="relative">
      <AuroraBackground className="min-h-screen px-4 pt-28 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8, ease: "easeInOut" }}
          className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center text-center"
        >
          {/* Glassmorphic logo card with glowing pulse */}
          <div className="animate-float">
            <div className="flex h-28 w-28 items-center justify-center rounded-3xl glass animate-pulse-glow sm:h-32 sm:w-32">
              <Image
                src="/yyw-logo.png"
                alt="YYW 战队徽标"
                width={96}
                height={96}
                priority
                className="object-contain drop-shadow-[0_0_18px_oklch(0.78_0.14_210_/_0.8)]"
              />
            </div>
          </div>

          <span className="mt-8 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium tracking-wide text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            {SITE.cnName} · 跨平台音游竞技战队
          </span>

          <h1 className="mt-6 text-balance text-4xl font-bold tracking-tight text-glow sm:text-6xl md:text-7xl">
            {SITE.fullName}
          </h1>

          <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-xl">
            {SITE.subtitle}
          </p>

          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
            <a
              href="#join"
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-primary/50 bg-primary/20 px-7 py-3.5 text-sm font-semibold text-foreground shadow-[0_0_30px_-6px_oklch(0.66_0.17_245)] transition-all hover:border-primary hover:bg-primary/30 hover:shadow-[0_0_44px_-4px_oklch(0.66_0.17_245)]"
            >
              申请审核加入
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={SITE.bilibili}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl glass px-7 py-3.5 text-sm font-semibold text-foreground transition-all hover:border-accent/40 hover:bg-white/10"
            >
              <Play className="h-4 w-4 text-accent" />
              观看战队视频
            </a>
          </div>

          {/* Floating mini stats */}
          <div className="mt-14 grid w-full max-w-2xl grid-cols-3 gap-3">
            {[
              { v: "13+", l: "覆盖音游" },
              { v: "276+", l: "战队成员" },
              { v: "1", l: "周年荣耀" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl glass px-4 py-5">
                <div className="text-2xl font-bold text-glow-cyan sm:text-3xl">{s.v}</div>
                <div className="mt-1 text-xs text-muted-foreground sm:text-sm">{s.l}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </AuroraBackground>
    </section>
  )
}
