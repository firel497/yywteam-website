import { useEffect, useState } from "react";
import "./score.css";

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
