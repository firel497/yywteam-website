import { useEffect, useRef, type CSSProperties } from "react";

const steps = [
  { title:"查看条件", text:"找到你所玩游戏的入队考核标准。", link:"/audits/#rules-entry", action:"查看入队条件" },
  { title:"加入审核群", text:"通过公开群号搜索并加入审核群。", link:"#review-group", action:"查看审核群号" },
  { title:"提交成绩", text:"按群内说明提交截图或完成审核。" },
  { title:"等待审核", text:"管理员确认成绩并告知审核结果。" },
  { title:"正式加入", text:"通过后，由管理员邀请进入正式群。" },
];

// Five engraved symbols sit on the same projection plane as the folded guide.
const symbols = [
  <g><path fill="var(--glass)" d="m26 55 31-18 29 14-31 19z"/><path d="m28 60 27 13 29-17m-54 8 25 12 27-15"/>
    <ellipse cx="63" cy="38" rx="12" ry="16" transform="rotate(30 63 38)" fill="var(--glass)" /><ellipse cx="63" cy="38" rx="8" ry="12" transform="rotate(30 63 38)" /><path d="m71 49 12 11 3-4-12-10" fill="var(--edge)"/></g>,
  <g><path d="m36 38 32-15 19 10v21L70 62l-1 9-9-6-6 2-18-10z" fill="var(--edge)"/><path d="m36 38 18 10 33-15m-33 15v19"/>
    <path d="m23 48 30-15 18 9v19l-19 9-10 12v-8l-19-9z" fill="var(--glass)"/><path d="m23 48 19 9 29-15M42 57v17m8-17 14-7m-14 13 9-5"/></g>,
  <g><path d="m29 42 35-19 17 9v37L47 88l-18-10z" fill="var(--edge)"/><path d="m29 42 18 10 34-20M47 52v36"/>
    <path d="m35 34 35-18 7 4v40L42 80l-7-4z" fill="var(--glass)"/><path d="m42 40 35-20m-35 20v40m5-37 24-13v22L47 65z"/><path d="m48 60 6-11 5 2 6-12 5 7"/><path d="m48 70 12-7"/></g>,
  <g><path d="m30 69 24-14 26 13-25 14z" fill="var(--edge)"/><path d="m30 69 25 13 25-14v4L55 86 30 73z"/><path d="M38 39c0 14 6 17 14 19-6 6-11 11-10 14l14 7 14-8c-1-8-7-12-12-15 9-6 13-13 12-23z" fill="var(--glass)"/>
    <path d="m42 44 12 6 12-6m-21 25 11-9 11 10-12 6z"/><path d="m29 33 25-14 27 13-26 15z" fill="var(--glass)"/><path d="m29 33 26 14 26-15v4L55 51 29 37z"/></g>,
  <g><path d="m22 71 36-20 29 14-36 21z" fill="var(--glass)"/><path d="m22 71 29 15 36-21m-52 4 22 11"/>
    <path d="M32 65V34l26-15 5 3v34l-6 4V27L38 38v30z" fill="var(--edge)"/><path d="M58 27 77 38v35L57 61z" fill="var(--glass)"/><path d="m64 34 8 5v25l-8-5zm-22 36 9-5m-2 8 11-6"/></g>,
];

function StepGlyph({ index }: { index: number }) {
  const symbolId = "join-glyph-" + index;
  return <svg className="route-glyph" viewBox="0 0 110 100" fill="none" aria-hidden="true" focusable="false">
    <defs><g id={symbolId}>{symbols[index]}</g></defs>
    <g className="route-projection" stroke="currentColor" strokeWidth=".7">
      <path d="m5 74 42 20 59-33M11 66l44 22 43-24M12 78l47-26m-24 36 46-26" strokeDasharray="2 3" />
    </g>
    <g className="route-symbol" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      <use href={"#" + symbolId} />
      <use className="route-ink" href={"#" + symbolId} />
    </g>
  </svg>;
}

export function JoinGuide({ still }: { still: boolean }) {
  const map = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = map.current;
    if (!el || still || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { el.classList.add("unfolded"); observer.disconnect(); }
    }, { threshold: .12 });
    observer.observe(el);
    return () => { observer.disconnect(); };
  }, [still]);
  return <ol className="route-map" ref={map} aria-label="入队流程">
    {steps.map((step,index) => <li key={step.title} style={{ "--order": index } as CSSProperties}>
      <div className="route-sheet">
        <div className="route-illustration"><StepGlyph index={index} /></div>
        <div className="route-copy"><span className="route-folio" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
          <h3>{step.title}</h3><p>{step.text}</p>
          {step.link && <a href={step.link}>{step.action}</a>}
        </div>
      </div>
    </li>)}
  </ol>;
}
