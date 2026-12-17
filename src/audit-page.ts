import { copyContactNumber } from "./copy-number";
import { auditRules } from "./data/audits";
import { openRuleTicket } from "./rule-ticket";
import { exactGame, games, matchingRules, preparationUrl } from "./game-index";
import { attachPreparation } from "./join-preparation";
import { groupAnchor, renderPlate } from "./game-plate";
import { ticketEditions, ticketInstruction } from "./ticket-content";

import { bindPaletteSwitch } from "./palette";

bindPaletteSwitch(document.querySelector<HTMLButtonElement>(".palette-switch"));
const form = document.querySelector<HTMLFormElement>("#rule-search")!;
const query = document.querySelector<HTMLInputElement>("#game-search")!;
const count = document.querySelector<HTMLOutputElement>("#result-count")!;
const sections = document.querySelectorAll<HTMLElement>("[data-rule-section]");
const overview = form.closest<HTMLElement>(".audit-overview")!;
const contents = overview.querySelector<HTMLElement>("nav")!;
const profiles = document.createElement("datalist");
profiles.id = "directory-games";
for (const game of games) {
  const option = document.createElement("option");
  option.value = game.name;
  profiles.append(option);
}
query.setAttribute("list", profiles.id);
query.placeholder = "例如 maimai、PJSK";
form.append(profiles);
const picker = document.querySelector<HTMLButtonElement>("#directory-picker")!;
const choices = document.querySelector<HTMLElement>("#directory-choices")!;
function togglePicker(open: boolean) {
  choices.hidden = !open;
  picker.setAttribute("aria-expanded", String(open));
}
for (const game of games) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = game.name;
  button.dataset.key = game.key;
  button.addEventListener("click", () => {
    togglePicker(false);
    query.value = game.name;
    filterGames();
    form.requestSubmit();
  });
  choices.append(button);
}
picker.addEventListener("click", () => togglePicker(choices.hidden));
form.addEventListener("keydown", event => {
  if (event.key !== "Escape" || choices.hidden) return;
  togglePicker(false);
  picker.focus();
});
query.addEventListener("focus", () => togglePicker(false));

const plate = document.createElement("section");
plate.id = "game-compare";
plate.className = "game-lens";
plate.setAttribute("aria-labelledby", "lens-title");
form.after(plate);
const panels = document.createElement("div");
panels.className = "game-panels";
contents.after(panels);
panels.append(...sections);
const candidateHelp = document.createElement("a");
candidateHelp.className = "candidate-help";
candidateHelp.href = "/#faq-not-qualified";
candidateHelp.textContent = "还没达到条件？查看候补说明 →";
panels.after(candidateHelp);
try {
  if (localStorage.getItem("yyw-motion-paused") === "yes") plate.dataset.still = "";
} catch { /* System motion preferences are respected independently. */ }

let displayed: string | undefined;
let previousParam: string | null;
let preparedId: string | undefined;
let removePreparation: (() => void) | undefined;
const contactSection = document.getElementById("review-group")!;
const returnLink = document.querySelector<HTMLAnchorElement>(".return-to-desk")!;

function updateReturnLink() {
  const params = new URLSearchParams(location.search);
  const game = exactGame(params.get("game") ?? "");
  const ref = params.get("prepare") ?? location.hash.slice(1);
  const rule = game?.rules.find(item => item.id === ref);
  const target = new URL("/", location.origin);
  target.hash = "audits";
  if (game) target.searchParams.set("game",game.key);
  if (rule) target.searchParams.set("rule",rule.id);
  returnLink.href = target.href;
}

function showPreparation(params: URLSearchParams) {
  const rule = auditRules.find(item => item.id === params.get("prepare"));
  if (preparedId === rule?.id) return;
  removePreparation?.();
  preparedId = rule?.id;
  removePreparation = rule ? attachPreparation(contactSection, rule) : undefined;
}

function setAddress(key: string | undefined, hash: string) {
  const address = new URL(location.href);
  if (key) address.searchParams.set("game", key);
  else address.searchParams.delete("game");
  if (hash !== "#review-group") address.searchParams.delete("prepare");
  address.hash = hash;
  previousParam = key ?? null;
  if (address.href !== location.href) history.replaceState(history.state, "", address);
  showPreparation(address.searchParams);
  updateReturnLink();
}

function filterGames() {
  const game = exactGame(query.value);
  const ids = matchingRules(query.value);
  const changed = displayed !== game?.key;
  if (game && changed) renderPlate(plate, game, query);
  if (changed) {
    for (const rule of auditRules) {
      const link = document.querySelector<HTMLAnchorElement>(`#${rule.id} .prepare-link`);
      if (link) link.href = preparationUrl(rule, game);
    }
  }
  displayed = game?.key;
  for (const button of choices.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.key === game?.key));
  }
  plate.hidden = !game;
  contents.hidden = Boolean(game);
  overview.toggleAttribute("data-profile", Boolean(game));
  let matches = 0;
  for (const section of sections) {
    let visible = 0;
    for (const card of section.querySelectorAll<HTMLDetailsElement>("details[data-game]")) {
      card.hidden = !ids.has(card.id);
      if (changed && game && !card.hidden) card.open = true;
      if (!card.hidden) visible++;
    }
    section.hidden = visible === 0;
    const link = contents.querySelector<HTMLAnchorElement>(`a[href="#${section.id}"]`);
    if (link) link.hidden = section.hidden;
    matches += visible;
  }
  count.textContent = matches ? `共 ${matches} 项考核` : "没有匹配的游戏。请缩短游戏名或清除搜索。";
  return game;
}

function revealLinkedRule() {
  let fragment: string;
  try { fragment = decodeURIComponent(location.hash.slice(1)); }
  catch { return; }
  const target = document.getElementById(fragment);
  if (target === plate) {
    (plate.hidden ? form : plate).scrollIntoView({ block: "start" });
    return;
  }
  if (target?.hasAttribute("data-rule-section")) {
    if (target.hidden) {
      query.value = "";
      filterGames();
      setAddress(undefined, location.hash);
      target.scrollIntoView({block:"start"});
    } else if (displayed) {
      for (const card of target.querySelectorAll<HTMLDetailsElement>("details:not([hidden])")) card.open = true;
    }
    return;
  }
  const card = target?.closest<HTMLDetailsElement>("details[data-game]");
  if (!target || !card) return;
  if (card.hidden) {
    query.value = "";
    filterGames();
    setAddress(undefined, location.hash);
  }
  card.open = true;
  target.scrollIntoView({ block: "start" });
}

form.hidden = false;
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!plate.hidden) {
    setAddress(displayed, "#game-compare");
    plate.scrollIntoView({ block: "start" });
    plate.querySelector<HTMLAnchorElement>("nav a")?.focus({preventScroll:true});
  }
});
form.addEventListener("reset", () => {
  query.value = "";
  filterGames();
  setAddress(undefined, "");
  query.focus();
});
query.addEventListener("input", () => {
  const game = filterGames();
  setAddress(game?.key, "");
});
function readAddress() {
  const params = new URLSearchParams(location.search);
  const key = params.get("game");
  if (previousParam !== key) {
    query.value = key ? exactGame(key)?.name ?? "" : "";
    previousParam = key;
  }
  filterGames();
  showPreparation(params);
  revealLinkedRule();
  updateReturnLink();
}
window.addEventListener("hashchange", () => { revealLinkedRule(); updateReturnLink(); });
window.addEventListener("popstate", readAddress);
window.addEventListener("pageshow", event => { if (event.persisted) readAddress(); });
plate.addEventListener("click", event => {
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (link?.hash && link.hash === location.hash) revealLinkedRule();
});

for (const rule of auditRules) {
  const card = document.getElementById(rule.id);
  if (!card) continue;
  const prepareLink = card.querySelector<HTMLAnchorElement>('a[href="#review-group"]');
  if (prepareLink) {
    prepareLink.className = "prepare-link";
    prepareLink.textContent = "入群准备单";
    prepareLink.href = preparationUrl(rule);
  }
  for (const title of card.querySelectorAll<HTMLElement>("h3")) {
    title.id = groupAnchor(rule.id, title.textContent.trim());
    title.tabIndex = -1;
  }
  const instruction = card.querySelector("p");
  if (instruction) instruction.textContent = ticketInstruction(rule);
  const permalink = card.querySelector<HTMLAnchorElement>(".rule-permalink");
  if (permalink) permalink.setAttribute("aria-label", `此项链接 · ${rule.game} · ${ticketEditions[rule.category].title}`);
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "ticket-trigger";
  trigger.textContent = "生成条件票";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.addEventListener("click", () => openRuleTicket(rule, trigger));
  card.append(trigger);
}
readAddress();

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
