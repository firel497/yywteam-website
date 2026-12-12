import { useEffect, useRef, useState } from "react";
import { Exposure } from "./OrbitSky";
import logo from "./media/yyw-logo.webp";
import type { Camera } from "./foil.worker";
import "./score.css";

const tau = Math.PI * 2;
const rest = { x: -.30, y: .16, z: -.30 };
const turnLength = 2.65;

export function OrbitSeal({ paused, reduced }: { paused: boolean; reduced: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const surfaceHost = useRef<HTMLDivElement>(null);
  const impulse = useRef<(() => void) | null>(null);
  const playback = useRef(!paused && !reduced);
  const refresh = useRef<(() => void) | null>(null);
  const [available, setAvailable] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [exposing, setExposing] = useState(false);
  useEffect(() => {
    playback.current = !paused && !reduced;
    if (!playback.current) setExposing(false);
    refresh.current?.();
  }, [paused, reduced]);
  useEffect(() => {
    const root = stage.current, host = surfaceHost.current;
    if (!root || !host || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;
    let worker: Worker | null = null;
    let ready = false, busy = false, displayed = false, pixels = 600;
    let visible = false, frame = 0, clock = 0, last = 0, spin = 0, start = -turnLength, baseSpin = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 680px)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let attempted = false;
    let camera: Camera = [rest.x,rest.y,rest.z,.4];
    function draw() {
      // Observer and React updates may arrive a frame after a fast scroll
      // or a system preference change. Don't submit a stale GPU frame.
      if (!ready || busy || !worker || !playback.current || reducedMotion.matches || document.hidden) return;
      if (window.scrollY && root!.getBoundingClientRect().bottom <= 0) return;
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
        const dt = last ? Math.min((now - last) / 1000, .25) : 0;
        last = now;
        clock += dt;
        const follow = 1 - Math.exp(-dt * 7);
        x += (targetX - x) * follow;
        y += (targetY - y) * follow;
        const t = Math.max(0, Math.min(1, (clock - start) / turnLength));
        const ease = t * t * (3 - 2 * t);
        // A repeat click starts from the current angle and always lands face-on.
        const landing = baseSpin > tau * .45 ? 2 * tau : tau;
        spin = start < 0 ? 0 : baseSpin + (landing - baseSpin) * ease;
        const opening = Math.sin(Math.PI * Math.min(1, clock / 3.9)) ** 2;
        camera = [rest.x + .19 * Math.sin(clock * .28) - opening * .20 + y * .24,
          rest.y + .42 * Math.sin(clock * .21) + opening * .37 + x * .34 + spin,
          rest.z + .09 * Math.sin(clock * .24) + opening * .25, clock * .82 + .4 + spin * .42];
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
      {animated && exposing && <Exposure key={"light"+pulse} onEnd={() => setExposing(false)} />}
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
      {animated && <button type="button" className="seal-hit" aria-label="让队徽环带回旋一次" onClick={() => { impulse.current?.(); setExposing(true); setPulse(n => n + 1); }} />}
    </div>
    {animated && <span className="seal-hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="17" height="17"><path d="M20 10a8 8 0 1 0-2 8M20 4v6h-6"/></svg>点击队徽回旋</span>}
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
