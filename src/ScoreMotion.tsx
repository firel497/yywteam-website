import { useEffect, useLayoutEffect, useRef, useState } from "react";
import logo from "./media/yyw-logo.webp";
import type { AuditTheme } from "./components/AuditBackground";
import type { Camera } from "./foil.worker";
import "./score.css";

const tau = Math.PI * 2;
const rest = { x: -.30, y: .16, z: -.30 };
const turnLength = 2.65;

export function OrbitSeal({ paused, reduced, onPause }: { paused: boolean; reduced: boolean; onPause: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const surfaceHost = useRef<HTMLDivElement>(null);
  const impulse = useRef<(() => void) | null>(null);
  const playback = useRef(!paused && !reduced);
  const refresh = useRef<(() => void) | null>(null);
  const [available, setAvailable] = useState(false);
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    playback.current = !paused && !reduced;
    refresh.current?.();
  }, [paused, reduced]);
  useEffect(() => {
    const root = stage.current, host = surfaceHost.current;
    if (!root || !host || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;
    let worker: Worker | null = null;
    let ready = false, busy = false, displayed = false, pixels = 600;
    let visible = false, frame = 0, clock = 0, last = 0, spin = 0, start = -turnLength, baseSpin = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const compact = window.matchMedia("(max-width: 680px)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let attempted = false;
    let camera: Camera = [rest.x,rest.y,rest.z,.4];
    function draw() {
      if (!ready || busy || !worker) return;
      busy = true;
      worker.postMessage({ pose: camera, size: pixels });
    }
    function initialize() {
      attempted = true;
      const canvas = document.createElement("canvas");
      if (!canvas.transferControlToOffscreen || !window.Worker) return;
      const fallback = () => {
        cancelAnimationFrame(frame); ready = busy = displayed = false; setAvailable(false);
        worker?.terminate(); worker = null; canvas.remove();
      };
      try {
        worker = new Worker(new URL("./foil.worker.ts",import.meta.url), { type: "module" });
        const offscreen = canvas.transferControlToOffscreen();
        host!.appendChild(canvas);
        worker.onerror = fallback;
        worker.onmessage = ({data}) => {
          if (data === "unavailable") { fallback(); return; }
          if (data === "lost") { ready = busy = displayed = false; cancelAnimationFrame(frame); setAvailable(false); return; }
          if (data === "ready") { ready = true; sync(); return; }
          busy = false;
          if (!displayed) { displayed = true; setAvailable(true); }
        };
        worker.postMessage({ surface: offscreen },[offscreen]);
      } catch { fallback(); }
    }
    function paint(now: number) {
      frame = 0;
      if (!ready || !visible || document.hidden || !playback.current) return;
      const step = compact.matches ? 1000 / 24 : 1000 / 36;
      if (!last || now - last >= step - 1) {
        const dt = last ? Math.min((now - last) / 1000, .09) : 0;
        last = now;
        clock += dt;
        const follow = 1 - Math.exp(-dt * 7);
        x += (targetX - x) * follow;
        y += (targetY - y) * follow;
        const t = Math.max(0, Math.min(1, (clock - start) / turnLength));
        const ease = t * t * (3 - 2 * t);
        spin = start < 0 ? 0 : baseSpin + tau * ease;
        const opening = Math.sin(Math.PI * Math.min(1, clock / 3.9)) ** 2;
        camera = [rest.x + .19 * Math.sin(clock * .28) - opening * .20 + y * .24,
          rest.y + .42 * Math.sin(clock * .21) + opening * .84 + x * .34 + spin,
          rest.z + .09 * Math.sin(clock * .24) + opening * .11, clock * .82 + .4 + spin * .42];
        draw();
      }
      frame = requestAnimationFrame(paint);
    }
    function resize() {
      const size = Math.max(1, Math.min(compact.matches ? 540 : 880,
        Math.round(host!.clientWidth * Math.min(1.5, devicePixelRatio))));
      if (pixels !== size) {
        pixels = size;
        if (visible && !document.hidden) draw();
      }
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      if (!visible || document.hidden || saveData || !playback.current) return;
      if (!attempted) initialize();
      if (ready) { resize(); paint(performance.now()); }
    }
    function track(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const rect = root!.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width * 2 - 1;
      targetY = (event.clientY - rect.top) / rect.height * 2 - 1;
    }
    const leave = () => { targetX = targetY = 0; };
    refresh.current = sync;
    impulse.current = () => { baseSpin = spin % tau; start = clock; };
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); });
    const sizeObserver = new ResizeObserver(resize);
    observer.observe(root); sizeObserver.observe(root);
    root.addEventListener("pointermove",track); root.addEventListener("pointerleave",leave);
    document.addEventListener("visibilitychange",sync);
    return () => {
      refresh.current = null; impulse.current = null; cancelAnimationFrame(frame); worker?.terminate(); host.replaceChildren();
      observer.disconnect(); sizeObserver.disconnect();
      root.removeEventListener("pointermove",track); root.removeEventListener("pointerleave",leave);
      document.removeEventListener("visibilitychange",sync);
    };
  }, []);
  const animated = !paused && !reduced;
  return <div className="seal-stage" ref={stage}>
    <div className="seal-object">
      <div className="seal-aura" />
      <svg className="seal-dial" viewBox="0 0 400 400" fill="none" aria-hidden="true">
        <circle cx="200" cy="200" r="184" stroke="currentColor" strokeWidth=".55" />
        <circle cx="200" cy="200" r="166" stroke="currentColor" strokeWidth=".5" strokeDasharray="3 6 1 6" />
        {Array.from({ length: 72 }, (_, i) => <path key={i} d={i % 6 === 0 ? "M200 12v9" : "M200 15v3"} transform={`rotate(${i*5} 200 200)`} stroke="currentColor" strokeWidth={i%6===0 ? 1.2 : .65} />)}
      </svg>
      <div className="seal-core"><img src={logo} width="800" height="800" alt="YYW Team 标志" /></div>
      <div className="seal-foil" data-live={!reduced && available}>
        <div className="seal-still" key={animated && !available ? pulse : "still"} data-turn={animated && !available && pulse > 0} />
        <div className="seal-surface" ref={surfaceHost} aria-hidden="true" />
      </div>
      {animated && pulse > 0 && <i key={pulse} className="seal-pulse" aria-hidden="true" />}
      {animated && <button type="button" className="seal-hit" aria-label="让队徽环带回旋一次" onClick={() => { impulse.current?.(); setPulse(n => n + 1); }} />}
    </div>
    {!reduced && <div className="seal-controls">
      {animated && <span className="seal-hint">点击环带回旋</span>}
      <button type="button" onClick={onPause} aria-label={paused ? "播放页面动效" : "暂停页面动效"} title={paused ? "播放页面动效" : "暂停页面动效"}>
        <svg viewBox="0 0 16 16" aria-hidden="true">{paused ? <path fill="currentColor" d="M5 3l8 5-8 5z" /> : <path fill="none" stroke="currentColor" strokeWidth="2" d="M5.5 3.5v9m5-9v9" />}</svg>
      </button>
    </div>}
  </div>;
}

// A family of phase-shifted strings folds into a single sheet. The knots are
// shared by the ink strokes and the highlights, so the two stay registered.
function stringPath(layer: number, mode: "statement" | AuditTheme) {
  const parts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const t = i / 100, u = t * tau;
    const envelope = Math.sin(Math.PI * t);
    let y: number;
    if (mode === "statement") {
      y = 134 + 43 * Math.cos(u * .86 + .2) + 48 * Math.sin(u * 1.25 - 1 + layer * 1.27)
        + 18 * Math.sin(u * 2.3 + layer * 2.0) + layer * 36 * Math.sin(u * 1.36 - .7);
    } else {
      const harmonic = mode === "entry" ? 1.04 : mode === "elite" ? 1.9 : 2.72;
      y = 116 + envelope * (39 * Math.sin(u * harmonic + layer * 1.8) + 27 * Math.cos(u * .68 - layer * 1.95))
        + layer * (12 + 25 * envelope);
    }
    parts.push(`${i ? "L" : "M"}${i*8} ${y.toFixed(1)}`);
  }
  return parts.join(" ");
}
const lineCount = 32;
const modes = ["statement","entry","elite","special"] as const;
const paths = Object.fromEntries(modes.map(mode => [mode, Array.from({length: lineCount}, (_, i) => stringPath(i / (lineCount - 1) * 2 - 1, mode))])) as Record<typeof modes[number],string[]>;

export function ScoreLines({ mode, still }: { mode: typeof modes[number]; still: boolean }) {
  const field = useRef<HTMLDivElement>(null);
  const previousMode = useRef(mode);
  const morphs = useRef<Animation[]>([]);
  useLayoutEffect(() => {
    const previous = previousMode.current;
    previousMode.current = mode;
    const curves = Array.from(field.current?.querySelectorAll("path") ?? []);
    const canMorph = !still && mode !== "statement" && previous !== mode
      && typeof curves[0]?.animate === "function" && CSS.supports("d", 'path("M0 0L1 1")');
    // On rapid selection, continue from the curve currently on screen.
    const from = canMorph ? curves.map((curve, i) => morphs.current[i]?.playState === "running"
      ? getComputedStyle(curve).getPropertyValue("d") : `path("${paths[previous][i]}")`) : [];
    morphs.current.forEach(animation => animation.cancel());
    morphs.current = canMorph ? curves.map((curve, i) => curve.animate([
      { d: from[i] }, { d: `path("${paths[mode][i]}")` },
    ], { duration: 640 + i * 3, easing: "cubic-bezier(.2,.72,.22,1)" })) : [];
  }, [mode, still]);
  useEffect(() => () => morphs.current.forEach(animation => animation.cancel()), []);
  useEffect(() => {
    const el = field.current;
    if (mode !== "statement" || still || !el || !("IntersectionObserver" in window)) return;
    let frame = 0;
    function update() {
      frame = 0;
      const rect = el!.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (innerHeight - rect.top) / (rect.height + innerHeight * .38)));
      el!.style.setProperty("--ink", String(.12 + .88 * t));
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { update(); window.addEventListener("scroll",schedule,{passive:true}); window.addEventListener("resize",schedule); }
      else { window.removeEventListener("scroll",schedule); window.removeEventListener("resize",schedule); }
    });
    observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll",schedule); window.removeEventListener("resize",schedule); el.style.removeProperty("--ink"); };
  }, [mode, still]);
  return <div ref={field} className={mode === "statement" ? "score-lines statement-lines" : "score-lines audit-lines"} data-mode={mode} aria-hidden="true">
    <svg viewBox="0 0 800 250" preserveAspectRatio="none" fill="none" focusable="false">
      <defs><linearGradient id={`foil-ink-${mode}`} x1="0%" y1="100%" x2="100%" y2="0%">
        <stop stopColor="var(--ink-low)" /><stop offset=".35" stopColor="var(--ink-mid)" />
        <stop offset=".58" stopColor="#fff" /><stop offset=".76" stopColor="var(--ink-low)" /><stop offset="1" stopColor="var(--ink-mid)" />
      </linearGradient></defs>
      <g stroke={`url(#foil-ink-${mode})`} strokeLinecap="round">
        {paths[mode].map((d,i) => <path key={i} d={d} pathLength="1" strokeWidth={i%8===0 ? 1.9 : 1.1} opacity={i%8===0 ? .98 : .72} />)}
      </g>
    </svg>
  </div>;
}

export function GalleryPrint({ src, label, still }: { src: string; label: string; still: boolean }) {
  const [plate, setPlate] = useState({ front: src, back: "" });
  useEffect(() => {
    if (still) setPlate(previous => previous.back ? { front: previous.front, back: "" } : previous);
  }, [still]);
  const pending = src !== plate.front;
  const underlay = pending ? plate.front : plate.back;
  return <div className="gallery-print">
    {underlay && <img className="print-underlay" src={underlay} alt="" aria-hidden="true" />}
    <img key={src} src={src} alt={label} loading="lazy" decoding="async" data-pending={pending}
      className={!pending && plate.back && !still ? "print-develop" : undefined}
      onLoad={() => setPlate(previous => previous.front === src ? previous : { front: src, back: still ? "" : previous.front })}
      onError={() => setPlate({ front: src, back: "" })}
      onAnimationEnd={() => setPlate(previous => ({ front: previous.front, back: "" }))} />
    {!pending && plate.back && !still && <div key={src + "-light"} className="print-light" aria-hidden="true" />}
  </div>;
}
