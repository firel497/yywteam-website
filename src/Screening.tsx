import { useEffect, useRef, useState } from "react";
import { getTemplateCollections, type TemplateItem } from "./data/elite";
import { Arrow, Wordmark } from "./OrbitSky";
import "./screening.css";

const slides = getTemplateCollections().flatMap(group =>
  group.items.filter(item => item.kind === "image").map(item => ({ item, title: group.title })));
const duration = 5200;

export function Screening({ initial, still, onClose }: {
  initial: TemplateItem; still: boolean; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const [index, setIndex] = useState(() => slides.findIndex(slide => slide.item.id === initial.id));
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState("");
  const [failed, setFailed] = useState("");
  const { item, title } = slides[index];
  const rolling = !still && playing && loaded === item.id && failed !== item.id;

  useEffect(() => {
    const element = dialog.current!;
    const pause = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", pause);
    element.showModal();
    return () => {
      document.removeEventListener("visibilitychange", pause);
      element.close();
    };
  }, []);
  useEffect(() => { if (still) setPlaying(false); }, [still]);
  useEffect(() => {
    if (!rolling) return;
    const timer = setTimeout(() => setIndex((index + 1) % slides.length), duration);
    return () => clearTimeout(timer);
  }, [index, rolling]);

  function turn(step: number) {
    setPlaying(false);
    setIndex(i => (i + step + slides.length) % slides.length);
  }
  function close() {
    dialog.current?.close();
    onClose();
  }
  return <dialog className="screening" ref={dialog} aria-label="精英头像放映"
    onCancel={event => { event.preventDefault(); close(); }}
    onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        turn(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
    <div className="screen-room">
      <div className="screen-ambience" aria-hidden="true">
        {slides.map(({item: print}) => print.id === item.id || print.id === loaded ?
          <img key={print.id} src={print.src} data-lit={loaded === print.id} alt="" /> : null)}
      </div>
      <header>
        <Wordmark />
        <span>精英头像图册</span>
        <button type="button" aria-label="关闭放映" onClick={close}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 4 20 20M20 4 4 20"/></svg>
        </button>
      </header>
      <div className="screen-view"
        onPointerDown={event=>{
          if (!event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          touch.current = event.clientX;
        }}
        onPointerCancel={()=>{touch.current=null;}}
        onPointerUp={event=>{
          if (!event.isPrimary || touch.current === null) return;
          const dx = event.clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx)>38) turn(dx>0 ? -1 : 1);
        }}>
        {slides.map(({item: print}) => print.id === item.id || print.id === loaded ?
          <img key={print.id} src={print.src} alt={print.label + " 精英头像原图"} draggable={false}
            data-lit={loaded === print.id} aria-hidden={loaded !== print.id}
            onLoad={() => { if (print.id === item.id) { setLoaded(print.id); setFailed(""); } }}
            onError={() => { setPlaying(false); setLoaded(""); setFailed(print.id); }} /> : null)}
        {failed === item.id && <p role="alert">原图未能载入，请切换至其他作品。</p>}
        {failed !== item.id && loaded !== item.id && <span className="screen-wait" role="status">正在载入原图…</span>}
      </div>
      <div className="screen-bar">
        <div className="screen-label" aria-live={playing ? "off" : "polite"}><b>{item.label}</b><span>{title}</span></div>
        <div className="screen-controls">
          <button type="button" aria-label="放映上一张" onClick={()=>turn(-1)}><Arrow /></button>
          {!still && <button type="button" aria-label={playing ? "暂停放映" : "自动放映"} disabled={failed === item.id} onClick={()=>setPlaying(!playing)}>
            <svg width="22" height="22" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d={playing ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 2L18 10 5 18Z"}/>
            </svg>
          </button>}
          <button type="button" aria-label="放映下一张" onClick={()=>turn(1)}><Arrow /></button>
        </div>
        <a href={item.src} target="_blank" rel="noreferrer" aria-label={"打开 " + item.label + " 原图"}>原图 ↗</a>
        <div className="screen-cues" aria-hidden="true">
          {slides.map(({item: print},i) => <i key={print.id} data-lit={i === index}>
            {rolling && i === index && <b style={{animationDuration: duration+"ms"}}/>}
          </i>)}
        </div>
      </div>
    </div>
  </dialog>;
}
