import { useEffect, useRef, useState, type PointerEvent } from "react";
import atlas from "./elite-lenticular.webp";
import { getTemplateCollections } from "./data/elite";
import "./editorial.css";

// The three panels in this print use the same Fire portrait from the archive.
const editions = (["v2", "v3", "vsp"] as const).map(id => {
  const collection = getTemplateCollections().find(entry => entry.id === id)!;
  const sample = collection.items[0];
  return { title: collection.title, version: collection.version, sample: sample.id, original: sample.src };
});
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function drawFacets(ctx: CanvasRenderingContext2D, image: HTMLImageElement, position: number) {
  const size = ctx.canvas.width;
  const panel = image.naturalWidth / editions.length;
  const count = 30;
  const width = size / count;
  const first = Math.min(Math.floor(position), editions.length - 2);
  const fraction = position - first;
  for (let strip = 0; strip < count; strip++) {
    const u = strip / (count - 1);
    // Each triangular facet turns slightly after its neighbour. Visible faces
    // divide the strip in proportion to their projected widths.
    const phase = clamp(fraction + (u - .5) * .40 * Math.sin(fraction * Math.PI), 0, 1);
    const theta = phase * Math.PI * 2 / 3;
    const a = Math.max(0, Math.cos(theta)), b = Math.max(0, Math.cos(Math.PI * 2 / 3 - theta));
    const split = width * a / (a + b);
    const dx = strip * width;
    const drawFace = (face: number, x: number, w: number, light: number) => {
      if (w < .07) return;
      ctx.drawImage(image, (face + strip / count) * panel, 0, panel / count, panel,
        x, 0, w + .45, size);
      ctx.fillStyle = `rgba(14,25,55,${(1-light)*.58})`;
      ctx.fillRect(x, 0, w, size);
    };
    drawFace(first, dx, split, a);
    drawFace(first + 1, dx + split, width - split, b);
    const gleam = Math.sin(phase * Math.PI) ** 2;
    ctx.fillStyle = `rgba(220,239,255,${gleam*.68})`;
    ctx.fillRect(dx + split - .6, 0, 1, size);
  }
}

function Rosette() {
  return <svg className="proof-rosette" viewBox="-60 -60 120 120" fill="none" aria-hidden="true">
    {Array.from({ length: 19 }, (_, i) =>
      <ellipse key={i} rx="48" ry="16" transform={`rotate(${i * 180 / 19})`} stroke="currentColor" strokeWidth=".8" />)}
    <circle r="54" stroke="currentColor" strokeWidth=".75" strokeDasharray="1 2.5" />
  </svg>;
}

export function EliteProof({ still }: { still: boolean }) {
  const [edition, setEdition] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const plate = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const selected = useRef(1);
  const motion = useRef<((target: number, immediate?: boolean) => void) | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; origin: number; value: number; horizontal: boolean } | null>(null);

  useEffect(() => {
    const print = plate.current, img = image.current, layer = canvas.current;
    if (!print || !img || !layer || still || imageFailed) return;
    const ctx = layer.getContext("2d");
    if (!ctx) return;
    let position = selected.current, target = position, frame = 0, last = 0, size = 480;
    let visible = false, introduced = false;
    function rest() {
      cancelAnimationFrame(frame); frame = last = 0;
      position = target; layer!.style.opacity = "0";
    }
    function paint(now: number) {
      frame = 0;
      if (document.hidden || !visible || !img!.naturalWidth) return;
      const elapsed = last ? Math.min(65, now - last) : 16;
      last = now;
      position += (target - position) * (1 - Math.exp(-elapsed / 120));
      if (Math.abs(target - position) < .001) position = target;
      if (position === selected.current && target === position) { rest(); return; }
      if (layer!.width !== size) layer!.width = layer!.height = size;
      drawFacets(ctx!, img!, position);
      layer!.style.opacity = "1";
      if (position !== target) frame = requestAnimationFrame(paint);
      else last = 0;
    }
    const animate = (next: number, immediate = false) => {
      target = clamp(next, 0, editions.length - 1);
      if (!visible || document.hidden || !img!.naturalWidth) { rest(); return; }
      if (immediate) position = target;
      if (!frame) { last = 0; frame = requestAnimationFrame(paint); }
    };
    motion.current = animate;
    const enter = () => {
      if (!visible || document.hidden || !img.complete || !img.naturalWidth) { rest(); return; }
      size = Math.min(720, Math.max(1, Math.round(layer.clientWidth * Math.min(devicePixelRatio, 1.65))));
      if (!introduced) {
        introduced = true;
        position = Math.max(0, selected.current - .84);
        animate(selected.current);
      }
    };
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting; enter();
    }, { threshold: 0 }) : null;
    if (observer) observer.observe(print); else { visible = true; enter(); }
    img.addEventListener("load", enter); window.addEventListener("resize", enter);
    document.addEventListener("visibilitychange", enter);
    return () => {
      rest(); observer?.disconnect(); motion.current = null; drag.current = null;
      img.removeEventListener("load", enter); window.removeEventListener("resize", enter);
      document.removeEventListener("visibilitychange", enter);
      print.style.removeProperty("--yaw"); print.style.removeProperty("--pitch");
      print.style.removeProperty("--shine");
    };
  }, [still, imageFailed]);

  function choose(index: number) {
    selected.current = index; setEdition(index); motion.current?.(index);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const root = event.currentTarget, box = root.getBoundingClientRect(), gesture = drag.current;
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    if (!still && (event.pointerType === "mouse" || gesture?.horizontal)) {
      root.style.setProperty("--yaw", `${(x-.5)*9}deg`);
      root.style.setProperty("--pitch", `${(.5-y)*7}deg`);
      root.style.setProperty("--shine", `${clamp(x*100,0,100)}%`);
    }
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.horizontal && Math.abs(dx) < 7) return;
    if (!gesture.horizontal && Math.abs(dx) < Math.abs(dy)) { drag.current = null; return; }
    gesture.horizontal = true;
    gesture.value = clamp(gesture.origin - dx / (box.width * .55), 0, editions.length - 1);
    motion.current?.(gesture.value, true);
  }
  function release(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    choose(!cancelled && gesture.horizontal ? Math.round(gesture.value) : selected.current);
    resetTilt();
  }
  function resetTilt() {
    for (const key of ["--yaw", "--pitch", "--shine"]) plate.current?.style.removeProperty(key);
  }
  const face = editions[edition];
  return <figure className="proof" aria-label="精英头像三版光栅卡">
    <div className="proof-platen" ref={plate}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        drag.current = { id:event.pointerId, x:event.clientX, y:event.clientY, origin:edition, value:edition, horizontal:false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={move} onPointerUp={event => release(event)} onPointerCancel={event => release(event, true)}
      onLostPointerCapture={event => { if (event.target === event.currentTarget) release(event,true); }}
      onPointerLeave={() => { if (!drag.current) resetTilt(); }}>
      <div className="proof-stock">
        <div className="proof-rail" aria-hidden="true"><strong>YYW</strong><i /><span>ELITE IDENTITY</span></div>
        <div className="proof-window">
          {imageFailed ? <img className="proof-alternative" src={face.original}
            loading="lazy" alt="" /> : <img className="proof-atlas" ref={image} src={atlas} alt="" width="1536" height="512"
            loading="lazy" decoding="async" draggable={false} onError={() => setImageFailed(true)}
            style={{transform:`translateX(${-100*edition/editions.length}%)`}} />}
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <div className="proof-imprint"><div><span>{face.version}</span><strong>{face.title}</strong></div><Rosette /></div>
      </div>
    </div>
    <figcaption className="proof-caption">
      <div className="proof-choose" role="group" aria-label="切换光栅卡版本">
        {editions.map((item,i) => <button type="button" key={item.version} aria-pressed={i===edition}
          aria-label={`展示 ${item.version} 头像`} onClick={() => choose(i)}>{item.version}</button>)}
      </div>
      <span className="proof-hint">左右拖动卡面换版</span>
      <a href={`#avatar-${face.sample}`}>在展廊查看 {face.version}</a>
    </figcaption>
  </figure>;
}
