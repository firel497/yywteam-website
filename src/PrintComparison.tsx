import { useEffect, useRef, useState, type CSSProperties } from "react";
import { getTemplateCollections, type TemplateItem } from "./data/elite";

const collections = getTemplateCollections();
const prints = collections.flatMap(collection => collection.items.filter(item => item.kind === "image"));

function PrintPane({ title, print, onSelect, excluded }: {
  title: string; print: TemplateItem; onSelect: (item: TemplateItem) => void; excluded: string;
}) {
  return <div className="comparison-selection">
      <label>{title}
        <select value={print.id} onChange={event => {
          const selected = prints.find(item => item.id === event.target.value);
          if (selected) onSelect(selected);
        }}>
          {collections.map(collection => <optgroup key={collection.id} label={collection.title}>
            {collection.items.filter(item => item.kind === "image").map(item =>
              <option key={item.id} value={item.id} disabled={item.id === excluded}>{item.label}</option>)}
          </optgroup>)}
        </select>
      </label>
      <a href={print.src} target="_blank" rel="noreferrer" aria-label={"打开 " + print.label + " 原图"}>原图 ↗</a>
  </div>;
}

export function PrintComparison({ initial, onClose }: { initial: TemplateItem; onClose: () => void }) {
  const [left, setLeft] = useState(initial);
  const [split, setSplit] = useState(false);
  const [position, setPosition] = useState(50);
  const [right, setRight] = useState(() => {
    const alternate = collections.find(collection => !collection.items.some(item => item.id === initial.id))!;
    const ordinal = initial.id.split("-").at(-1);
    return alternate.items.find(item => item.kind === "image" && item.id.endsWith("-" + ordinal)) ?? alternate.items[0];
  });
  const dialog = useRef<HTMLDialogElement>(null);
  function dismiss() {
    dialog.current?.close();
    onClose();
  }
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog className="comparison-dialog" ref={dialog} aria-labelledby="comparison-title"
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
    <div className="comparison-shell" data-split={split}>
      <header>
        <h2 id="comparison-title">头像样张对照</h2>
        <div className="compare-modes" role="group" aria-label="对照方式">
          <button type="button" aria-pressed={!split} onClick={() => setSplit(false)}>并排</button>
          <button type="button" aria-pressed={split} onClick={() => setSplit(true)}>滑动叠图</button>
        </div>
        <button type="button" onClick={dismiss}>关闭 <span aria-hidden="true">×</span></button>
      </header>
      <div className="comparison-images" style={{"--cut": position + "%"} as CSSProperties}>
        <img className="left-print" src={left.src} alt={left.label + " 精英头像原图"} draggable={false} />
        <img src={right.src} alt={right.label + " 精英头像原图"} draggable={false} />
        {split && <>
          <div className="split-edge" aria-hidden="true"><span>‹　›</span></div>
          <input type="range" min={0} max={100} value={position} aria-label="调整两张头像的分界位置"
            aria-valuetext={"左图 " + position + "%，右图 " + (100 - position) + "%"}
            onChange={event => setPosition(event.target.valueAsNumber)} />
        </>}
      </div>
      <div className="comparison-choices">
        <PrintPane title="左图" print={left} onSelect={setLeft} excluded={right.id} />
        <PrintPane title="右图" print={right} onSelect={setRight} excluded={left.id} />
      </div>
    </div>
  </dialog>;
}
