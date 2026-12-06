import { auditUpdatedAt, type AuditRule } from "./data/audits";
import { ticketEditions, ticketInstruction } from "./ticket-content";
import { copyFieldValue } from "./copy-number";
import "./join-preparation.css";

type Choice = { label: string; prompt: string; options: string[] };

function choicesFor(rule: AuditRule): Choice[] {
  const columns = rule.conditionColumns ?? [];
  if (rule.id === "special-phira") {
    return columns.map(column => ({ label: column.title, prompt: "选择一首谱面", options: column.conditions }));
  }
  if (rule.id === "special-malody") {
    return [{ label: "准备咨询的键型", prompt: "选择键型", options: columns.map(column => column.title) }];
  }
  if (rule.matchMode === "any" && rule.conditions.length > 1) {
    return [{ label: "准备咨询的条件", prompt: "选择一项条件", options: rule.conditions }];
  }
  return [];
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Only option labels are remembered. Revalidate them against the current rules on every load.
function savedChoices(key: string, choices: Choice[]): string[] {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    if (Array.isArray(stored)) return choices.map((choice, i) => choice.options.includes(stored[i]) ? stored[i] : "");
  } catch { /* The form also works without browser storage. */ }
  return choices.map(() => "");
}

export function attachPreparation(section: HTMLElement, rule: AuditRule) {
  const group = section.querySelector<HTMLElement>(".directory-contact")!;
  const heading = section.querySelector("h2")!;
  const originalTitle = heading.textContent;
  heading.textContent = "入群准备单";
  const sheet = element("article", "prep-sheet");
  sheet.setAttribute("aria-labelledby", "prep-game");
  sheet.dataset.category = rule.category;
  group.before(sheet);

  const header = element("header", "prep-header");
  const identity = element("div", "prep-identity");
  const edition = ticketEditions[rule.category].title;
  const gameName = element("h3", "", rule.game);
  gameName.id = "prep-game";
  const source = element("a", "prep-source", "查看规则原文");
  const sourceUrl = new URL(location.href);
  sourceUrl.searchParams.delete("prepare");
  sourceUrl.hash = rule.id;
  source.href = sourceUrl.href;
  identity.append(element("p", "prep-edition", edition), gameName);
  header.append(identity, source);

  const body = element("div", "prep-body");
  const options = element("div", "prep-options");
  options.append(element("h4", "prep-label", "考核要求"), element("p", "prep-instruction", ticketInstruction(rule)));
  const choices = choicesFor(rule);
  const key = ["yyw-preparation", auditUpdatedAt, rule.id].join(":");
  const selected = savedChoices(key, choices);
  if (!choices.length) {
    const conditions = element("ul", "prep-conditions");
    for (const condition of rule.conditions) conditions.append(element("li", "", condition.trim()));
    for (const column of rule.conditionColumns ?? []) {
      conditions.append(element("li", "", column.title + "：" + column.conditions.join("、")));
    }
    options.append(conditions);
  }
  if (rule.note) options.append(element("p", "prep-note", rule.note));
  const message = element("div", "prep-message");
  const label = element("label", "prep-label", "给群管理员的咨询草稿");
  label.htmlFor = "prep-draft";
  const draft = element("textarea", "prep-draft");
  draft.id = label.htmlFor;
  draft.readOnly = true;
  draft.rows = 6;
  const bubble = element("div", "prep-bubble");
  bubble.append(draft);
  const copy = element("button", "prep-copy", "复制咨询文字");
  copy.type = "button";
  const status = element("output", "prep-status");
  status.setAttribute("role", "status");
  let revision = 0;

  function refreshDraft() {
    const lines = ["你好，我想咨询 YYW 的" + edition.replace(" · ", "") + "。", "游戏：" + rule.game];
    if (rule.id === "special-phira") {
      choices.forEach((choice, i) => lines.push(choice.label + "：" + (selected[i] || "尚未选曲")));
    } else if (rule.id === "special-malody") {
      const column = rule.conditionColumns?.find(group => group.title === selected[0]);
      lines.push(column ? "键型：" + column.title + "（" + column.conditions.join("、") + "）" : "想了解适合我键型的单项条件。");
    } else if (choices.length) {
      lines.push(selected[0] ? "想咨询的条件：" + selected[0] : "想了解可选条件：" + choices[0].options.join(" 或 "));
    } else {
      const conditions = [...rule.conditions, ...(rule.conditionColumns ?? []).map(group => group.title + "：" + group.conditions.join("、"))];
      if (conditions.length) lines.push("规则要求：" + conditions.map(text => text.trim()).join("；"));
    }
    lines.push("请问需要准备什么成绩材料，怎么提交？");
    draft.value = lines.join("\n");
    status.textContent = "";
    revision++;
  }
  choices.forEach((choice, i) => {
    const label = element("label", "prep-choice", choice.label);
    const select = element("select", "");
    select.add(new Option(choice.prompt, ""));
    for (const value of choice.options) select.add(new Option(value, value));
    select.value = selected[i];
    select.addEventListener("change", () => {
      selected[i] = select.value;
      try { sessionStorage.setItem(key, JSON.stringify(selected)); } catch { /* Keep the current selection in memory. */ }
      refreshDraft();
    });
    label.append(select);
    options.append(label);
  });
  refreshDraft();
  copy.addEventListener("click", async () => {
    if (copy.getAttribute("aria-disabled") === "true") return;
    const version = revision;
    copy.setAttribute("aria-disabled", "true");
    const copied = await copyFieldValue(draft);
    copy.removeAttribute("aria-disabled");
    if (version === revision) status.textContent = copied ? "已复制，可在 QQ 中粘贴。" : "请选中上方草稿，手动复制。";
  });
  const actions = element("div", "prep-actions");
  actions.append(copy, status);
  message.append(label, bubble, actions);
  body.append(options, message);
  sheet.append(header, body, group);
  return () => {
    heading.textContent = originalTitle;
    sheet.before(group);
    sheet.remove();
  };
}
