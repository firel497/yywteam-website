import { auditUpdatedAt, type AuditRule } from "./data/audits";
import { ticketEditions, ticketInstruction } from "./ticket-content";
import "./rule-ticket.css";

let current: HTMLDialogElement | null = null;

export function openRuleTicket(rule: AuditRule, trigger: HTMLButtonElement) {
  if (current?.open) return;
  const dialog = document.createElement("dialog");
  if (typeof dialog.showModal !== "function") {
    location.assign("/audits/#" + rule.id);
    return;
  }
  current = dialog;
  dialog.className = "ticket-dialog";
  dialog.setAttribute("aria-labelledby", "ticket-type ticket-name");
  dialog.innerHTML = `
    <div class="ticket-layout">
      <div class="ticket-controls">
        <button type="button" class="ticket-close" aria-label="关闭审核条件票" autofocus>×</button>
        <p class="ticket-kicker" id="ticket-type">YYW / 审核条件票</p>
        <h2 id="ticket-name"></h2>
        <p class="ticket-edition"></p>
        <div class="ticket-tools">
          <a class="ticket-save" hidden>保存 PNG <span aria-hidden="true">↓</span></a>
          <button type="button" class="ticket-share" hidden>分享图片 <span aria-hidden="true">↗</span></button>
          <a class="ticket-source">查看此项原文 <span aria-hidden="true">↗</span></a>
        </div>
        <p class="ticket-status" role="status"></p>
      </div>
      <div class="ticket-tray" role="region" aria-label="票面预览" tabindex="0">
        <div class="ticket-paper"><img hidden alt=""><span class="ticket-foil" aria-hidden="true"></span><div class="ticket-transcript"></div></div>
      </div>
    </div>`;

  const find = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const name = find("h2"), status = find(".ticket-status"), source = find<HTMLAnchorElement>(".ticket-source");
  const image = find<HTMLImageElement>("img"), transcript = find(".ticket-transcript");
  const download = find<HTMLAnchorElement>(".ticket-save"), share = find<HTMLButtonElement>(".ticket-share");
  name.textContent = rule.game;
  const edition = ticketEditions[rule.category];
  find(".ticket-edition").textContent = edition.title;
  const tray = find(".ticket-tray"), paper = find(".ticket-paper");
  source.href = "/audits/#" + rule.id;
  source.addEventListener("click", () => dialog.close());
  find(".ticket-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  let objectURL = "";
  dialog.addEventListener("close", () => {
    if (objectURL) URL.revokeObjectURL(objectURL);
    dialog.remove();
    if (current === dialog) {
      current = null;
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    }
  }, { once: true });
  if (trigger.closest('[data-motion="still"]')) dialog.dataset.still = "";
  try {
    if (localStorage.getItem("yyw-motion-paused") === "yes") dialog.dataset.still = "";
  } catch { /* The system motion preference also applies through CSS. */ }
  document.body.append(dialog);
  dialog.showModal();
  status.textContent = "正在生成票面…";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  paper.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || motion.matches || dialog.hasAttribute("data-still")) return;
    const bounds = paper.getBoundingClientRect();
    const position = (event.clientX - bounds.left) / bounds.width;
    paper.style.setProperty("--foil-light", (position * 130 - 15) + "%");
    paper.dataset.lit = "";
  });
  paper.addEventListener("pointerleave", () => { delete paper.dataset.lit; });

  // Preserve a readable alternative even when Canvas, PNG encoding or the
  // on-demand renderer is unavailable in an embedded browser.
  const text = (tag: string, value: string) => {
    const element = document.createElement(tag);
    element.textContent = value;
    transcript.append(element);
  };
  const parts = [rule.game, ticketInstruction(rule)];
  text("strong", rule.game);
  const conditions = (items: string[]) => {
    if (!items.length) return;
    const list = document.createElement("ul");
    for (const item of items) {
      const li = document.createElement("li"); li.textContent = item; list.append(li);
      parts.push(item);
    }
    transcript.append(list);
  };
  text("p", ticketInstruction(rule));
  conditions(rule.conditions);
  for (const group of rule.conditionColumns ?? []) {
    text("strong", group.title); parts.push(group.title); conditions(group.conditions);
  }
  if (rule.note) { text("p", rule.note); parts.push(rule.note); }
  text("small", "规则更新 " + auditUpdatedAt);

  async function prepare() {
    const { drawTicket } = await import("./ticket-art");
    if (!dialog.open) return;
    const blob = await new Promise<Blob>((resolve, reject) => {
      drawTicket(rule).toBlob(result => result ? resolve(result) : reject(new Error("PNG unavailable")), "image/png");
    });
    if (!dialog.open) return;
    objectURL = URL.createObjectURL(blob);
    image.src = objectURL;
    image.alt = [edition.title, ...parts, "规则更新 " + auditUpdatedAt].join("。");
    await image.decode();
    if (!dialog.open) return;
    image.hidden = false;
    transcript.hidden = true;
    dialog.dataset.ready = "";
    download.download = `YYW-${rule.id}-${auditUpdatedAt}.png`;
    download.href = objectURL;
    download.hidden = false;
    status.textContent = tray.scrollHeight > tray.clientHeight + 2
      ? "可滚动查看完整票面，长按图片也可保存。"
      : "手机也可以长按票面保存图片。";
    if (typeof File !== "function" || !navigator.canShare || !navigator.share) return;
    const file = new File([blob], download.download, { type: "image/png" });
    const data = { files: [file] };
    try { if (!navigator.canShare(data)) return; } catch { return; }
    share.hidden = false;
    share.addEventListener("click", async () => {
      try { await navigator.share(data); }
      catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          status.textContent = "系统分享暂不可用，可保存 PNG 后发送。";
        }
      }
    });
  }
  void prepare().catch(() => {
    if (dialog.open) status.textContent = "当前浏览器未能生成图片，可阅读票面文字或查看原文。";
  });
}
