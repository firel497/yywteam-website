export type AuditGroup = "entry" | "elite-general" | "elite-special";

export type AuditRule = {
  id: string;
  game: string;
  category: AuditGroup;
  matchMode: "any" | "all" | "custom";
  conditions: string[];
  note?: string;
  instruction?: string;
  conditionColumns?: Array<{
    title: string;
    conditions: string[];
  }>;
};

export const auditUpdatedAt = "2026.07.23";

export const auditRules: AuditRule[] = [
  { id: "entry-phigros", game: "Phigros", category: "entry", matchMode: "any", conditions: ["Rks ≥ 15.75", "金曲数量 ≥ 45"] },
  { id: "entry-maimai", game: "maimai", category: "entry", matchMode: "all", conditions: ["Rating ≥ 13000"] },
  { id: "entry-arcaea", game: "Arcaea", category: "entry", matchMode: "all", conditions: ["Ptt ≥ 11.75"] },
  { id: "entry-malody", game: "Malody", category: "entry", matchMode: "any", conditions: ["4K 入队考核谱 Pass", "6K / 7K 1dan Pass"] },
  { id: "entry-chunithm", game: "CHUNITHM", category: "entry", matchMode: "all", conditions: ["Rating ≥ 15.25"] },
  { id: "entry-orzmic", game: "Orzmic", category: "entry", matchMode: "all", conditions: ["Rat ≥ 13.00", "≥ 5 次方"], note: "“≥ 5 次方”的准确含义待确认" },
  { id: "entry-pjsk", game: "Project SEKAI", category: "entry", matchMode: "any", conditions: ["FC 等级 ≥ 30 的谱面", "AP 等级 ≥ 28 的谱面"] },
  { id: "entry-dfc", game: "DFC", category: "entry", matchMode: "all", conditions: ["adan Pass 或以上"] },
  { id: "entry-dynamite", game: "Dynamite", category: "entry", matchMode: "all", conditions: ["15000 r 值"] },
  { id: "entry-ryceam", game: "RYCEAM", category: "entry", matchMode: "all", conditions: ["MR ≥ 15.75"] },
  { id: "entry-rotaeno", game: "Rotaeno", category: "entry", matchMode: "all", conditions: ["音律值 ≥ 15.5"] },
  { id: "entry-di3", game: "D.I.3", category: "entry", matchMode: "all", conditions: ["10-3 通过"] },
  { id: "entry-dancecube", game: "舞立方", category: "entry", matchMode: "all", conditions: ["1400"], note: "完整字段名称待确认" },
  { id: "entry-milthm", game: "Milthm", category: "entry", matchMode: "all", conditions: ["Reality ≥ 11.00"] },
  { id: "entry-ongeki", game: "ONGEKI", category: "entry", matchMode: "all", conditions: ["Rating ≥ 16"] },

  { id: "elite-phigros", game: "Phigros", category: "elite-general", matchMode: "all", conditions: ["Rks ≥ 16.95"] },
  { id: "elite-malody", game: "Malody / osu!mania", category: "elite-general", matchMode: "any", conditions: ["4K 精英考核谱 V3 Pass", "6K / 7K 精英考核谱 Pass"] },
  { id: "elite-arcaea", game: "Arcaea", category: "elite-general", matchMode: "all", conditions: ["Ptt ≥ 13.10"] },
  { id: "elite-maimai", game: "maimai", category: "elite-general", matchMode: "all", conditions: ["Rating ≥ 16100", "任意将牌"], note: "“任意将牌”的标准写法待确认" },
  { id: "elite-chunithm", game: "CHUNITHM", category: "elite-general", matchMode: "all", conditions: ["Rating ≥ 17.20"] },
  { id: "elite-ryceam", game: "RYCEAM", category: "elite-general", matchMode: "all", conditions: ["MR ≥ 17.00"] },
  { id: "elite-rotaeno", game: "Rotaeno", category: "elite-general", matchMode: "all", conditions: ["音律值 ≥ 17.70"] },
  { id: "elite-pjsk", game: "Project SEKAI", category: "elite-general", matchMode: "all", conditions: ["≥ 35 难度歌曲", "Good 或以下总数 ≤ 3"] },
  { id: "elite-dfc", game: "DFC", category: "elite-general", matchMode: "all", conditions: ["Gamma Pass", "Delta 任意单曲 Pass"] },
  { id: "elite-dynamite", game: "Dynamite", category: "elite-general", matchMode: "all", conditions: ["30000 r 值"] },
  { id: "elite-orzmic", game: "Orzmic", category: "elite-general", matchMode: "all", conditions: ["Rating ≥ 14.05"] },
  { id: "elite-dancecube", game: "舞立方", category: "elite-general", matchMode: "all", conditions: ["Rating ≥ 2000"] },
  { id: "elite-ongeki", game: "ONGEKI", category: "elite-general", matchMode: "all", conditions: ["Rating ≥ 19"] },
  { id: "elite-milthm", game: "Milthm", category: "elite-general", matchMode: "all", conditions: ["Reality ≥ 13.40"] },

  {
    id: "special-phira",
    game: "Phira · 键盘单项",
    category: "elite-special",
    matchMode: "custom",
    conditions: [],
    instruction: "高难与准谱两边各选一首通过",
    conditionColumns: [
      { title: "高难", conditions: ["RinFall 3Dan ≥ 95.5%", "Gate Openerz ≥ 97.5%", "The Final EndGame ≥ 97.5%", "Intersect Thunderbolt ≥ 97.2%", "Fallen Symphony ≥ 96%"] },
      { title: "准谱", conditions: ["RinFall 2Dan ≥ 98.75%", "Agni7EEE ≥ 99.3%", "Eviternity AT17 ≥ 99%"] },
    ],
  },
  {
    id: "special-malody",
    game: "Malody / osu!mania",
    category: "elite-special",
    matchMode: "custom",
    conditions: [],
    instruction: "对应键型栏内条件通过即可申请",
    conditionColumns: [
      { title: "4K", conditions: ["YYW Special 系列（叠 / 技 / 乱 / 切）", "LN 14dan Pass"] },
      { title: "6K / 7K", conditions: ["单项 9dan"] },
    ],
  },
];

export function getAuditRules(group: AuditGroup) {
  return auditRules.filter((rule) => rule.category === group);
}
