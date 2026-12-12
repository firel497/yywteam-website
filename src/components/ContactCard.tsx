import { useEffect, useRef, useState } from "react";
import { copyContactNumber } from "../copy-number";

type ContactCardProps = {
  id: string;
  caption: string;
  name: string;
  numberLabel: string;
  value: string;
};

export function ContactCard({ id, caption, name, numberLabel, value }: ContactCardProps) {
  const field = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "manual">("idle");

  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copyNumber() {
    if (status === "pending" || !field.current) return;
    setStatus("pending");
    setStatus(await copyContactNumber(field.current) ? "copied" : "manual");
  }

  return (
    <article id={id} tabIndex={-1} aria-labelledby={id + "-title"} data-reveal data-copy={status}>
      <span>{caption}</span>
      <h3 id={id + "-title"}>{name}</h3>
      <label className="contact-number">
        {numberLabel}
        <input ref={field} type="text" value={value} size={value.length} readOnly
          onFocus={(event) => event.currentTarget.select()} />
      </label>
      <button type="button" onClick={copyNumber} aria-disabled={status === "pending"}>
        复制{numberLabel}<i aria-hidden="true">{status === "copied" ? "✓" : <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="7" y="6" width="10" height="12" rx="1.5" /><path d="M4.5 14H3V2h10v1.5" />
        </svg>}</i>
      </button>
      <p className="copy-status" role="status">
        {status === "copied" && `已复制${numberLabel}`}
        {status === "manual" && "自动复制未成功，请选中上方号码手动复制。"}
      </p>
    </article>
  );
}
