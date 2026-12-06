import { useEffect, useRef, useState } from "react";
import { getFaqItems, type FaqItem } from "./data/faq";

const destinations: Record<string, [string, string]> = {
  "about-yyw": ["#about", "了解战队"],
  "how-to-join": ["#join", "查看五步入队流程"],
  "not-qualified": ["#review-group", "查看审核群号"],
  "audit-types": ["/audits/", "按游戏查考核"],
  "official-group": ["#review-group", "查找审核群"],
  "rule-updates": ["/audits/", "查看现行规则"],
  "elite-benefits": ["#elite", "查看精英权益与头像"],
};

function Answer({ item, first }: { item: FaqItem; first: boolean }) {
  const id = "faq-" + item.id;
  const details = useRef<HTMLDetailsElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [manualUrl, setManualUrl] = useState("");
  const action = destinations[item.id];

  useEffect(() => {
    if (first && details.current && !location.hash.startsWith("#faq-")) details.current.open = true;
  }, [first]);
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);
  useEffect(() => {
    if (status === "manual" && field.current && details.current?.open && document.activeElement === copyButton.current) {
      field.current.focus({ preventScroll:true });
      field.current.select();
    }
  }, [status]);

  async function copyLink() {
    const url = new URL(location.pathname, location.origin);
    url.hash = id;
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus("copied");
    } catch {
      setManualUrl(url.href);
      setStatus("manual");
    }
  }
  return <details id={id} ref={details} className="faq-item" data-reveal>
    <summary><h3>{item.question}</h3><i aria-hidden="true">+</i></summary>
    <div className="faq-answer">
      <p>{item.answer}</p>
      <div className="faq-actions">
        {action && <a href={action[0]}>{action[1]} <span aria-hidden="true">→</span></a>}
        <button type="button" ref={copyButton} onClick={copyLink}>复制本题链接</button>
      </div>
      <span className="faq-status" role="status">{status === "copied" ? "链接已复制" : status === "manual" ? "可选中下面的链接手动复制。" : ""}</span>
      {status === "manual" && <input aria-label="本题链接" readOnly ref={field} value={manualUrl} onFocus={event => event.currentTarget.select()} />}
    </div>
  </details>;
}

export function FaqAnswers() {
  useEffect(() => {
    let frame = 0;
    function reveal() {
      cancelAnimationFrame(frame);
      if (!location.hash.startsWith("#faq-")) return;
      const target = document.getElementById(location.hash.slice(1));
      if (!(target instanceof HTMLDetailsElement) || !target.classList.contains("faq-item")) return;
      target.open = true;
      frame = requestAnimationFrame(() => {
        target.querySelector("summary")?.focus({preventScroll:true});
        target.scrollIntoView({block:"start", behavior:"instant"});
      });
    }
    // Native hashchange does not fire if the player closes the linked
    // answer and follows the very same link again.
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link && link.href === location.href && link.hash.startsWith("#faq-")) reveal();
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", reveal);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return <div className="faq-list">
    {getFaqItems().map((item,index) => <Answer key={item.id} item={item} first={index === 0} />)}
  </div>;
}
