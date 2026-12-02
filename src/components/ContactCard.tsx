import { useEffect, useRef, useState } from "react";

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
    if (status === "pending") return;
    const initialFocus = document.activeElement;
    setStatus("pending");
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        setStatus("copied");
        return;
      } catch {
        // Embedded browsers can expose the API while disallowing writes.
      }
    }

    const input = field.current;
    if (input && document.activeElement === initialFocus) {
      input.focus({ preventScroll: true });
      input.select();
      try {
        if (document.execCommand("copy")) {
          if (initialFocus instanceof HTMLButtonElement) initialFocus.focus({ preventScroll: true });
          setStatus("copied");
          return;
        }
      } catch {
        // The visible number stays selectable when both copy methods fail.
      }
    }
    setStatus("manual");
  }

  return (
    <article id={id} tabIndex={-1} aria-labelledby={id + "-title"} data-reveal>
      <span>{caption}</span>
      <h3 id={id + "-title"}>{name}</h3>
      <label className="contact-number">
        {numberLabel}
        <input ref={field} type="text" value={value} size={value.length} readOnly
          onFocus={(event) => event.currentTarget.select()} />
      </label>
      <button type="button" onClick={copyNumber} aria-disabled={status === "pending"}>
        复制{numberLabel}<i aria-hidden="true">↗</i>
      </button>
      <p className="copy-status" role="status">
        {status === "copied" && `已复制${numberLabel}`}
        {status === "manual" && "自动复制未成功，请选中上方号码手动复制。"}
      </p>
    </article>
  );
}
