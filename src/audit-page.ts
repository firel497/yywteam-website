import { copyContactNumber } from "./copy-number";
import { auditRules } from "./data/audits";
import { openRuleTicket } from "./rule-ticket";

const form = document.querySelector<HTMLFormElement>("#rule-search")!;
const query = document.querySelector<HTMLInputElement>("#game-search")!;
const count = document.querySelector<HTMLOutputElement>("#result-count")!;
const sections = document.querySelectorAll<HTMLElement>("[data-rule-section]");
const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/\s+/g, "");

function filterGames() {
  const term = normalize(query.value);
  let matches = 0;
  for (const section of sections) {
    let visible = 0;
    for (const card of section.querySelectorAll<HTMLDetailsElement>("details[data-game]")) {
      card.hidden = !normalize(card.dataset.game ?? "").includes(term);
      if (!card.hidden) visible++;
    }
    section.hidden = visible === 0;
    const link = document.querySelector<HTMLAnchorElement>(`nav a[href="#${section.id}"]`);
    if (link) link.hidden = section.hidden;
    matches += visible;
  }
  count.textContent = matches ? `共 ${matches} 项考核` : "没有匹配的游戏。请缩短游戏名或清除搜索。";
}

function revealLinkedRule() {
  const target = document.getElementById(location.hash.slice(1));
  if (!(target instanceof HTMLDetailsElement)) return;
  if (target.hidden) {
    query.value = "";
    filterGames();
  }
  target.open = true;
  target.scrollIntoView({ block: "start" });
}

form.hidden = false;
form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("reset", () => {
  query.value = "";
  filterGames();
  query.focus();
});
query.addEventListener("input", filterGames);
window.addEventListener("hashchange", revealLinkedRule);
filterGames();
revealLinkedRule();

for (const rule of auditRules) {
  const card = document.getElementById(rule.id);
  if (!card) continue;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "ticket-trigger";
  trigger.textContent = "生成条件票";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.addEventListener("click", () => openRuleTicket(rule, trigger));
  card.append(trigger);
}

for (const card of document.querySelectorAll<HTMLElement>(".directory-contact")) {
  const button = card.querySelector<HTMLButtonElement>("button")!;
  const input = card.querySelector("input")!;
  const status = card.querySelector("output")!;
  button.hidden = false;
  input.addEventListener("focus", () => input.select());
  button.addEventListener("click", async () => {
    if (button.getAttribute("aria-disabled") === "true") return;
    button.setAttribute("aria-disabled", "true");
    status.textContent = "";
    status.textContent = await copyContactNumber(input) ? "号码已复制" : "请选中上方号码手动复制。";
    button.removeAttribute("aria-disabled");
  });
}
