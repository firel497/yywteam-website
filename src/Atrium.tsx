import { useEffect, useRef } from "react";
import { drawStill, home, project, renderCity } from "./atrium-render";
import { makeCity, type Point } from "./skyline";
import { orangePalette } from "./palette";
import "./atrium.css";

const gates: { point: Point; label: string; href:string }[] = [
  { point:[-40,42,-27], label:"精英计划", href:"#elite" },
  { point:[30,30,4], label:"头像图册", href:"#templates" },
  { point:[0,17,29], label:"加入我们", href:"#join" },
];

export function Atrium({still}: {still:boolean}) {
  const root = useRef<HTMLElement>(null);
  const paused = useRef(still);
  const redraw = useRef<() => void>(undefined);
  useEffect(() => {
    paused.current=still;
    redraw.current?.();
  },[still]);
  useEffect(() => {
    const stage = root.current!;
    const canvas = stage.querySelector("canvas")!;
    const fallback = stage.querySelectorAll("canvas")[1];
    const city=makeCity();
    const links = [...stage.querySelectorAll<HTMLElement>(".gate")];
    const pins = links.map(link=>link.querySelector("i")!);
    const lines = [...stage.querySelectorAll<SVGPathElement>(".gate-lines path")];
    let ports:number[][] = [], width=0;
    let scene = renderCity(canvas,city);
    let orange = orangePalette();
    let frame=0, last=0, time=0, visible=true, yaw=home.yaw;
    let offset=0;
    let drag: {id:number; x:number; angle:number} | undefined;
    function begin(event:PointerEvent) {
      if (!scene || paused.current || !event.isPrimary || event.button!==0 || event.target!==canvas) return;
      drag={id:event.pointerId,x:event.clientX,angle:offset};
      canvas.setPointerCapture(event.pointerId);
    }
    function turn(event:PointerEvent) {
      if(!drag || event.pointerId!==drag.id) return;
      offset=Math.max(-.55,Math.min(.91,drag.angle+(event.clientX-drag.x)*2.45/width));
    }
    function end() {drag=undefined;}
    canvas.addEventListener("pointerdown",begin);
    canvas.addEventListener("pointermove",turn);
    canvas.addEventListener("lostpointercapture",end);
    function draw(now:number) {
      const still=paused.current;
      frame=0;
      if(!visible || document.hidden) return;
      if(!still && last) time+=Math.min(.15,(now-last)/1000);
      last=now;
      const current = links.findIndex(link=>link.matches(":hover,:focus-visible"));
      if (!drag) offset*=.95;
      const target = home.yaw + offset + (drag ? 0 : [-.21,.26,.29][current] ?? 0);
      yaw+=(target-yaw)*(drag ? .32 : .085);
      const approach=still ? 0 : Math.exp(-time*1.48);
      const cam = still || !scene ? home : {
        ...home, yaw:yaw+Math.sin(time*.16)*.035-.17*approach, zoom:home.zoom+.23*approach,
        pitch:home.pitch+.068*approach+Math.sin(time*.19)*.012,
      };
      scene?.draw(cam,time,orange);
      ports.forEach(([px,py],i)=>{
        const [x,y]=project(gates[i].point,cam);
        const dx=x*1000-px,dy=y*1000-py;
        const bend = Math.sign(dx)*Math.min(Math.abs(dx),Math.abs(dy));
        lines[i].setAttribute("d",`M${px} ${py}H${px+dx-bend}L${x*1000} ${y*1000}`);
        pins[i].style.transform=`translate(${dx*width/1000}px,${dy*width/1000}px) rotate(45deg)`;
      });
      if(scene && !still) frame=requestAnimationFrame(update);
    }
    function update(now:number) {
      if(now-last < 32) { frame=requestAnimationFrame(update);return; }
      draw(now);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      last=0;
      const size=Math.max(1,Math.round(Math.min(1560,stage.clientWidth*Math.min(Math.max(devicePixelRatio,1.22),2))));
      if(canvas.width!==size) canvas.width=canvas.height=size;
      fallback.hidden=!!scene;
      canvas.hidden=!scene;
      if (!scene) {
        fallback.width=fallback.height=size;
        drawStill(fallback,city,orange);
      }
      const rect=stage.getBoundingClientRect();
      width=rect.width;
      ports=links.map(link=>{
        const box=link.getBoundingClientRect();
        return [(box.x+box.width/2-rect.x)*1000/rect.width,(box.bottom-rect.y)*1000/rect.height];
      });
      draw(performance.now());
    }
    function lost(e:Event) { e.preventDefault(); scene=undefined;refresh(); }
    function restored() { scene=renderCity(canvas,city);refresh(); }
    canvas.addEventListener("webglcontextlost",lost);
    canvas.addEventListener("webglcontextrestored",restored);
    const observer=new IntersectionObserver(([entry])=>{
      if(visible===entry.isIntersecting) return;
      visible=entry.isIntersecting;
      stage.toggleAttribute("data-out",!visible);
      refresh();
    });
    observer.observe(stage);
    const palette = new MutationObserver(() => {
      orange = orangePalette();
      // The active render loop picks up the material on its next frame.
      if (!scene || paused.current) refresh();
    });
    palette.observe(document.documentElement, {attributeFilter:["data-palette"]});
    const resize=new ResizeObserver(()=>{ if (width!==stage.getBoundingClientRect().width) refresh(); });
    window.addEventListener("resize",refresh);
    resize.observe(stage);
    document.addEventListener("visibilitychange",refresh);
    redraw.current=refresh;
    refresh();
    return ()=>{
      redraw.current=undefined;
      canvas.removeEventListener("pointerdown",begin);
      canvas.removeEventListener("pointermove",turn);
      canvas.removeEventListener("lostpointercapture",end);
      palette.disconnect();observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange",refresh);
      window.removeEventListener("resize",refresh);
      canvas.removeEventListener("webglcontextlost",lost);
      canvas.removeEventListener("webglcontextrestored",restored);
      scene?.dispose();
    };
  },[]);
  return <nav className="atrium" ref={root} aria-label="空中之翼">
    <canvas aria-hidden="true"/>
    <canvas aria-hidden="true" hidden/>
    <svg className="swifts" viewBox="0 0 1000 1000" aria-hidden="true">
      {[[383,247,1],[341,232,.68],[315,260,.47],[432,221,.7],[472,233,.47],[320,275,.6],[422,258,.42],[365,273,.52]].map(([x,y,scale],i)=>
        <g key={i} transform={`translate(${x} ${y}) scale(${scale}) rotate(${i%2?12:-19})`}>
          <path d="M0 0Q-4 -5 -14 -4Q-6 -2 0 3Q4 -1 11 -2Q4 -4 0 0Z" />
        </g>
      )}
    </svg>
    <svg className="gate-lines" viewBox="0 0 1000 1000" aria-hidden="true">
      {gates.map(g=><path key={g.href}/>)}
    </svg>
    {gates.map((g,i)=><a key={g.href} href={g.href} className={"gate gate-"+i}>
      <i aria-hidden="true"/><span>{g.label}<b aria-hidden="true">↗</b></span>
    </a>)}
  </nav>;
}
