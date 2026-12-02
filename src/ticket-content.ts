import type { AuditRule } from "./data/audits";

export const ticketEditions = {
  entry: { title: "入队考核", english: "ENTRY", hue: 209 },
  "elite-general": { title: "精英 · 综合考核", english: "GENERAL", hue: 257 },
  "elite-special": { title: "精英 · 单项考核", english: "SPECIAL", hue: 173 },
};

export function ticketInstruction(rule: AuditRule) {
  if (rule.instruction) return rule.instruction;
  if (rule.conditions.length === 1) return "通过条件";
  return rule.matchMode === "any" ? "满足任一条件" : "同时满足以下条件";
}
