import { auditUpdatedAt, type AuditRule } from "./data/audits";
import type { GameProfile } from "./game-index";
import { ticketEditions, ticketInstruction } from "./ticket-content";

function rulePreview(rule: AuditRule) {
  const preview = document.createElement("span");
  preview.className = "index-preview";
  if (rule.instruction || !rule.conditions.length) {
    preview.textContent = ticketInstruction(rule);
    return preview;
  }
  rule.conditions.forEach((condition, index) => {
    const line = document.createElement("span");
    if (index) {
      const joiner = document.createElement("small");
      joiner.textContent = rule.matchMode === "any" ? "或 " : "且 ";
      line.append(joiner);
    }
    line.append(condition.trim());
    preview.append(line);
  });
  return preview;
}

export function renderPlate(plate: HTMLElement, game: GameProfile, search: HTMLInputElement) {
  plate.innerHTML = `<header class="index-cover">
    <div><p>考核速查</p><h2 id="lens-title"></h2></div>
    <button type="button" class="lens-change">更换游戏</button>
  </header>
  <nav class="index-rules" aria-label="查看此游戏的考核要求"></nav>`;
  plate.querySelector("h2")!.textContent = game.name;
  plate.querySelector("button")!.addEventListener("click", () => {
    search.focus();
    search.select();
  });

  const nav = plate.querySelector("nav")!;
  for (const rule of game.rules) {
    const item = document.createElement("a");
    item.href = "#" + rule.id;
    item.dataset.category = rule.category;
    const label = document.createElement("strong");
    const specialty = rule.game.split(" · ")[1];
    label.textContent = specialty && rule.category === "elite-special" ? "精英 · " + specialty : ticketEditions[rule.category].title;
    const action = document.createElement("span");
    action.className = "index-action";
    action.innerHTML = '查看详情 <i aria-hidden="true">↓</i>';
    item.append(label, rulePreview(rule), action);
    nav.append(item);
  }
  if (game.rules.length === 1) {
    const [rule] = game.rules;
    const columns = rule.conditionColumns;
    if (columns?.length) {
      const groups = document.createElement("div");
      groups.className = "index-groups";
      for (const column of columns) {
        const link = document.createElement("a");
        link.href = "#" + groupAnchor(rule.id, column.title);
        link.textContent = column.title + " · " + column.conditions.length + (rule.id === "special-phira" ? " 首" : " 项");
        groups.append(link);
      }
      plate.append(groups);
    }
  }
  const updated = document.createElement("small");
  updated.className = "index-date";
  updated.textContent = "规则更新 " + auditUpdatedAt;
  plate.querySelector(".index-cover > div")!.append(updated);
}

export function groupAnchor(ruleId: string, title: string) {
  return ruleId + "-group-" + title.replaceAll(" ", "").replaceAll("/", "-");
}
