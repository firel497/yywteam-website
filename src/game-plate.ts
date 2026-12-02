import type { AuditGroup } from "./data/audits";
import type { GameProfile } from "./game-index";
import { ticketEditions } from "./ticket-content";

const colors: Record<AuditGroup, string> = {
  entry: "#9bcafb", "elite-general": "#c9b1f5", "elite-special": "#88dfc9",
};

function refraction(groups: AuditGroup[]) {
  // The ports sit on the same evenly spaced rows as their corresponding links.
  const bundles = groups.map((group, index) => {
    const y = (index + .5) * 180 / groups.length;
    const strands = Array.from({ length: 13 }, (_, strand) => {
      const offset = strand - 6;
      const wave = Math.sin(strand * Math.PI / 12) * 12;
      return `<path d="M212 94 Q233 ${92 + offset * .55} 254 ${90 + offset * 1.2} C306 ${82 + offset * 3.2 - wave},348 ${y + offset * 2.8 + wave},399 ${y + offset * .65} S448 ${y},478 ${y}"/>`;
    }).join("");
    return `<g data-beam="${group}" style="--beam:${colors[group]}">
      <g class="beam-thread">${strands}</g>
      <path class="beam-glint" pathLength="100" d="M212 94 Q238 87 254 90 C312 79,348 ${y + 5},399 ${y} S446 ${y},478 ${y}"/>
      <circle class="beam-port" cx="476" cy="${y}" r="3.2"/>
    </g>`;
  }).join("");
  const intake = Array.from({length:19}, (_, i) => {
    const y = 36 + i * 6;
    return `<path d="M0 ${y} C73 ${y},110 ${93 + (i-9)*1.5},167 ${90 + (i-9)*.85} L212 94"/>`;
  }).join("");
  return `<svg class="lens-optic" viewBox="0 0 480 180" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="prism-front" x1="0" y1="0" x2="1" y2=".9" gradientUnits="objectBoundingBox"><stop stop-color="#cbeaf8" stop-opacity=".86"/><stop offset=".31" stop-color="#648baa" stop-opacity=".38"/><stop offset=".64" stop-color="#91a4d6" stop-opacity=".17"/><stop offset="1" stop-color="#b1cce4" stop-opacity=".62"/></linearGradient>
      <linearGradient id="prism-side" x2="1" y2="1"><stop stop-color="#f0e1ff" stop-opacity=".74"/><stop offset=".45" stop-color="#7687bd" stop-opacity=".52"/><stop offset="1" stop-color="#234858" stop-opacity=".9"/></linearGradient>
      <radialGradient id="prism-aura"><stop stop-color="#c5eaff" stop-opacity=".37"/><stop offset=".36" stop-color="#adc9ef" stop-opacity=".13"/><stop offset="1" stop-color="#8d9ecf" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="212" cy="94" rx="116" ry="78" fill="url(#prism-aura)"/>
    <g class="prism-intake">${intake}</g>
    <g class="prism-body" stroke-linejoin="round">
      <path d="M155 143 194 27 275 117Z" fill="url(#prism-front)" stroke="#afd3ea" stroke-opacity=".80"/>
      <path d="M194 27 222 39 284 105 275 117Z" fill="url(#prism-side)" stroke="#d7e2ef" stroke-opacity=".7"/>
      <path class="prism-flash" d="M194 27 222 39 284 105 275 117Z"/>
      <path d="M155 143 275 117 284 105 174 126Z" fill="#8eb8d3" fill-opacity=".32" stroke="#adcde4" stroke-opacity=".7"/>
      <path d="M164 133 195 39 262 111Z" fill="none" stroke="#def4ff" stroke-opacity=".29"/>
      <path d="M164 139 212 94 194 29" fill="none" stroke="#cbe8ff" stroke-opacity=".4"/>
      <path d="M170 137 201 43 265 114" fill="none" stroke="#b8a7f7" stroke-opacity=".35"/>
    </g>
    ${bundles}
    <path d="M204 94h16m-8-7v14" stroke="#f3f7ff" stroke-width="1.2"/>
  </svg>`;
}

export function renderPlate(plate: HTMLElement, game: GameProfile, search: HTMLInputElement) {
  const groups = [...new Set(game.rules.map(rule => rule.category))];
  // Only category keys and computed geometry enter the SVG. Game names and
  // rule IDs are assigned via DOM properties.
  plate.innerHTML = `<div class="lens-caption"><p>按游戏对照</p><h2 id="lens-title"></h2>
    <button type="button" class="lens-change">更换游戏</button></div>
    <div class="lens-score">${refraction(groups)}<nav aria-label="跳到此游戏的考核"></nav></div>`;
  plate.querySelector("h2")!.textContent = game.name;
  plate.querySelector("button")!.addEventListener("click", () => { search.focus(); search.select(); });
  const nav = plate.querySelector("nav")!;
  for (const group of groups) {
    const link = document.createElement("a");
    link.href = "#rules-" + group;
    link.style.setProperty("--beam", colors[group]);
    link.textContent = ticketEditions[group].title;
    nav.append(link);
    const beam = plate.querySelector<SVGGElement>(`[data-beam="${group}"]`)!;
    const highlight = () => {
      beam.classList.add("beam-active");
      plate.style.setProperty("--reflection", colors[group]);
    };
    const restore = () => { if (!link.matches(":hover, :focus-visible")) beam.classList.remove("beam-active"); };
    link.addEventListener("pointerenter", highlight);
    link.addEventListener("focus", highlight);
    link.addEventListener("pointerleave", restore);
    link.addEventListener("blur", restore);
  }
}
