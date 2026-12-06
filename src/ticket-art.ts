import { auditUpdatedAt, type AuditGroup, type AuditRule } from "./data/audits";
import { ticketEditions, ticketInstruction } from "./ticket-content";

const width = 840;
const margin = 50;
const sans = '"Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
const mono = 'Consolas, "SFMono-Regular", monospace';
const tau = Math.PI * 2;

function lines(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const rows: string[] = [];
  let current = "";
  // Keep Latin words together and allow Chinese to wrap between characters.
  const tokens = text.trim().match(/[A-Za-z0-9.!%≥≤/-]+|\s+|[^\s]/gu) ?? [];
  for (const token of tokens) {
    if (current && ctx.measureText(current + token).width > max) {
      rows.push(current.trimEnd());
      current = "";
    }
    for (const char of token) {
      if (current && ctx.measureText(current + char).width > max) {
        rows.push(current.trimEnd());
        current = "";
      }
      if (current || char.trim()) current += char;
    }
  }
  if (current.trim()) rows.push(current.trim());
  return rows;
}

// Each engraved ring is sampled on a tilted torus. Sorting short arcs by
// depth lets the metallic ribs cross in front of one another on the print.
function engrave(ctx: CanvasRenderingContext2D, category: AuditGroup) {
  const { hue } = ticketEditions[category];
  const lobes = category === "entry" ? 2 : category === "elite-general" ? 3 : 5;
  const tilt = category === "elite-special" ? .80 : 1.06;
  const segments: { x: number; y: number; xx: number; yy: number; z: number; light: number }[] = [];
  for (let band = 0; band < 92; band++) {
    const t = band * tau / 92;
    let last: { x: number; y: number; z: number } | undefined;
    for (let i = 0; i <= 72; i++) {
      const v = i * tau / 72 + t * .62;
      const r = 116 + 38 * Math.cos(v) + 13 * Math.sin(lobes * t + v);
      const x = r * Math.cos(t), y = r * Math.sin(t);
      const z = 45 * Math.sin(v) + 32 * Math.sin(t * lobes);
      const ry = y * Math.cos(tilt) - z * Math.sin(tilt);
      const depth = y * Math.sin(tilt) + z * Math.cos(tilt);
      const scale = 1.10 + depth / 1000;
      const next = { x: 654 + scale * (x * .88 + ry * .48), y: 150 + scale * (ry * .88 - x * .48), z: depth };
      if (last) segments.push({ x: last.x, y: last.y, xx: next.x, yy: next.y, z: depth,
        light: Math.max(0, Math.cos(v - .8) * .58 + Math.cos(t + 1.2) * .42) });
      last = next;
    }
  }
  segments.sort((a,b) => a.z - b.z);
  ctx.lineWidth = 1.75;
  for (const arc of segments) {
    const front = Math.max(0, Math.min(1, (arc.z + 140) / 300));
    ctx.strokeStyle = `hsl(${hue + 30 * arc.light} 68% ${18 + 42 * front + 33 * arc.light}%)`;
    ctx.beginPath(); ctx.moveTo(arc.x, arc.y); ctx.lineTo(arc.xx, arc.yy); ctx.stroke();
  }
}

type Label = { text: string; x: number; y: number; font: string; color: string };

export function drawTicket(rule: AuditRule) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const edition = ticketEditions[rule.category];
  const labels: Label[] = [];
  const dividers: number[] = [];
  const bullets: number[] = [];
  let y = 350;
  const add = (text: string, font: string, color: string, step: number, x = margin) => {
    ctx.font = font;
    for (const line of lines(ctx, text, width - margin - x)) {
      labels.push({ text: line, x, y, font, color });
      y += step;
    }
  };
  add(ticketInstruction(rule), `600 32px ${sans}`, "#182b42", 46);
  y += 12;
  const groups = rule.conditionColumns ?? [];
  const conditions = (items: string[]) => {
    for (const item of items) {
      bullets.push(y - 10);
      add(item, `500 33px ${sans}`, "#142334", 48, margin + 30);
      y += 8;
    }
  };
  conditions(rule.conditions);
  for (const group of groups) {
    dividers.push(y - 24);
    y += 17;
    add(group.title, `650 27px ${sans}`, "#3a5c75", 46);
    conditions(group.conditions);
    y += 18;
  }
  if (rule.note) add("注：" + rule.note, `25px ${sans}`, "#405268", 38);
  const tear = Math.max(575, y + 6);
  canvas.width = width;
  canvas.height = tear + 126;

  // The perforation and side notches are part of the exported transparent PNG.
  ctx.beginPath();
  ctx.roundRect(0, 0, width, canvas.height, 14);
  ctx.clip();
  ctx.fillStyle = "#f1f4ef"; ctx.fillRect(0, 0, width, canvas.height);
  const paper = ctx.createLinearGradient(0, 270, width, canvas.height);
  paper.addColorStop(0, "#f8f9f4"); paper.addColorStop(.6, "#eef2ef"); paper.addColorStop(1, "#dde6eb");
  ctx.fillStyle = paper; ctx.fillRect(0, 285, width, canvas.height);
  const ink = ctx.createLinearGradient(0, 260, width, 25);
  ink.addColorStop(0, "#121f31"); ink.addColorStop(.55, "#1e3146"); ink.addColorStop(1, `hsl(${edition.hue} 34% 23%)`);
  ctx.fillStyle = ink; ctx.fillRect(0, 0, width, 286);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, width, 286); ctx.clip();
  ctx.strokeStyle = "#cde0ef25"; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.ellipse(654, 150, 120 + i * 24, 98 + i * 14, -.48, 0, tau); ctx.stroke();
  }
  engrave(ctx, rule.category);
  ctx.restore();
  ctx.fillStyle = "#c7d7e4"; ctx.font = `600 23px ${mono}`;
  ctx.fillText("YYW  /  " + edition.english, margin, 57);
  const titleLines = rule.game.split(" · ");
  const title = titleLines[0];
  let size = 72;
  do { ctx.font = `600 ${size}px ${sans}`; size--; } while (ctx.measureText(title).width > 472 && size > 23);
  ctx.fillStyle = "#f3f7fc"; ctx.fillText(title, margin - 2, 173);
  ctx.font = `500 28px ${sans}`;
  ctx.fillText(edition.title + (titleLines.length > 1 ? "  /  " + titleLines.slice(1).join(" · ") : ""), margin, 234);
  for (const label of labels) {
    ctx.font = label.font; ctx.fillStyle = label.color; ctx.fillText(label.text, label.x, label.y);
  }
  ctx.fillStyle = `hsl(${edition.hue} 35% 43%)`;
  for (const by of bullets) { ctx.beginPath(); ctx.arc(margin + 6, by, 4.4, 0, tau); ctx.fill(); }
  ctx.strokeStyle = "#bdcbd2";
  for (const line of dividers) { ctx.beginPath(); ctx.moveTo(margin, line); ctx.lineTo(width - margin, line); ctx.stroke(); }
  ctx.strokeStyle = "#8b9da9"; ctx.setLineDash([7, 8]);
  ctx.beginPath(); ctx.moveTo(0, tear); ctx.lineTo(width, tear); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#374e63"; ctx.font = `600 23px ${sans}`;
  ctx.fillText("规则更新  " + auditUpdatedAt, margin, tear + 49);
  ctx.font = `23px ${sans}`; ctx.fillText("申请前请核对官网与审核群的最新说明。", margin, tear + 90);
  ctx.textAlign = "right"; ctx.font = `600 26px ${mono}`; ctx.fillText("YYW", width - margin, tear + 68);
  ctx.globalCompositeOperation = "destination-out";
  for (const x of [0, width]) { ctx.beginPath(); ctx.arc(x, tear, 13, 0, tau); ctx.fill(); }
  return canvas;
}
