"use client"

import { cn } from "@/lib/utils"
import type React from "react"
import type { CSSProperties, ReactNode } from "react"

interface AuroraBackgroundProps extends React.HTMLProps<HTMLDivElement> {
  children: ReactNode
  showRadialGradient?: boolean
  /** Color theme for the aurora gradient. */
  colorVariant?: "blue" | "gold"
}

// Per-variant CSS variable overrides. "blue" falls back to the global tokens.
const VARIANT_VARS: Record<"blue" | "gold", CSSProperties> = {
  blue: {},
  gold: {
    ["--aurora-1" as string]: "oklch(0.82 0.13 85)",
    ["--aurora-2" as string]: "oklch(0.86 0.12 95)",
    ["--aurora-3" as string]: "oklch(0.78 0.14 75)",
    ["--aurora-4" as string]: "oklch(0.88 0.11 100)",
    ["--aurora-5" as string]: "oklch(0.74 0.13 70)",
  },
}

export const AuroraBackground = ({
  className,
  children,
  showRadialGradient = true,
  colorVariant = "blue",
  style,
  ...props
}: AuroraBackgroundProps) => {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center bg-background text-foreground transition-bg",
        className,
      )}
      style={{ ...VARIANT_VARS[colorVariant], ...style }}
      {...props}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          className={cn(
            `
            [--aurora:repeating-linear-gradient(100deg,var(--aurora-1)_10%,var(--aurora-2)_15%,var(--aurora-3)_20%,var(--aurora-4)_25%,var(--aurora-5)_30%)]
            [--dark-gradient:repeating-linear-gradient(100deg,var(--aurora-dark)_0%,var(--aurora-dark)_7%,transparent_10%,transparent_12%,var(--aurora-dark)_16%)]
            [background-image:var(--dark-gradient),var(--aurora)]
            [background-size:300%,_200%]
            [background-position:50%_50%,50%_50%]
            filter blur-[10px]
            after:content-[""] after:absolute after:inset-0 after:[background-image:var(--dark-gradient),var(--aurora)]
            after:[background-size:200%,_100%]
            after:animate-aurora after:[background-attachment:fixed] after:mix-blend-soft-light
            pointer-events-none
            absolute -inset-[10px] opacity-56 will-change-transform`,
            showRadialGradient && `[mask-image:radial-gradient(ellipse_at_100%_0%,black_10%,transparent_70%)]`,
          )}
        />
      </div>
      {children}
    </div>
  )
}
