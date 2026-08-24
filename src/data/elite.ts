export type EliteBenefit = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  status?: string;
  links?: { label: string; url: string }[];
};

export type TemplateItem = {
  id: string;
  label: string;
  kind: "image" | "video";
  src: string;
};

export type TemplateCollection = {
  id: "v2" | "v3" | "vsp";
  version: string;
  title: string;
  description: string;
  note: string;
  items: TemplateItem[];
};

export const eliteBenefits: EliteBenefit[] = [
  {
    id: "avatar",
    eyebrow: "IDENTITY",
    title: "免费制作精英头像",
    description: "通过精英考核后，可免费制作 YYW 精英成员头像，让实力拥有清晰、独特的身份表达。",
  },
  {
    id: "submission",
    eyebrow: "SHOWCASE",
    title: "获得官号投稿机会",
    description: "可向 YYW 官方账号投稿，让成绩、作品与个人故事被更多玩家看见。",
    links: [
      { label: "BILIBILI 官号", url: "https://space.bilibili.com/3546773939292161" },
      { label: "队长抖音", url: "https://v.douyin.com/ftWuTdxelCY/" },
    ],
  },
  {
    id: "hall-of-fame",
    eyebrow: "LEGACY",
    title: "成为未来的代表成员",
    description: "网站后续完整建设时，最具代表性的精英成员将有机会进入 YYW 网站名人堂。",
    status: "未来开放",
  },
];

export const templateCollections: TemplateCollection[] = [
  {
    id: "v3",
    version: "V3",
    title: "现行精英头像",
    description: "更克制的蓝白视觉与清晰的成员身份标识，是目前主要使用的精英头像版本。",
    note: "6 个展示样例",
    items: [
      { id: "v3-01", label: "V3 · 01", kind: "image", src: "/templates/web/v3/v3_01.jpg" },
      { id: "v3-02", label: "V3 · 02", kind: "image", src: "/templates/web/v3/v3_02.jpg" },
      { id: "v3-03", label: "V3 · 03", kind: "image", src: "/templates/web/v3/v3_03.jpg" },
      { id: "v3-04", label: "V3 · 04", kind: "image", src: "/templates/web/v3/v3_04.jpg" },
      { id: "v3-05", label: "V3 · 05", kind: "image", src: "/templates/web/v3/v3_05.jpg" },
      { id: "v3-06", label: "V3 · 06", kind: "image", src: "/templates/web/v3/v3_06.jpg" },
    ],
  },
  {
    id: "v2",
    version: "V2",
    title: "经典动态版本",
    description: "YYW 精英头像的经典视觉系统，包含静态成品与三款动态展示。",
    note: "6 个静态样例 · 3 个动态样例",
    items: [
      { id: "v2-01", label: "V2 · 01", kind: "image", src: "/templates/web/v2/v2_01.jpg" },
      { id: "v2-02", label: "V2 · 02", kind: "image", src: "/templates/web/v2/v2_02.jpg" },
      { id: "v2-03", label: "V2 · 03", kind: "image", src: "/templates/web/v2/v2_03.jpg" },
      { id: "v2-04", label: "V2 · 04", kind: "image", src: "/templates/web/v2/v2_04.jpg" },
      { id: "v2-05", label: "V2 · 05", kind: "image", src: "/templates/web/v2/v2_05.jpg" },
      { id: "v2-06", label: "V2 · 06", kind: "image", src: "/templates/web/v2/v2_06.jpg" },
      { id: "v2-motion-01", label: "V2 · MOTION 01", kind: "video", src: "/templates/v2/motion/v2_motion_01.mp4" },
      { id: "v2-motion-02", label: "V2 · MOTION 02", kind: "video", src: "/templates/v2/motion/v2_motion_02.mp4" },
      { id: "v2-motion-03", label: "V2 · MOTION 03", kind: "video", src: "/templates/v2/motion/v2_motion_03.mp4" },
    ],
  },
  {
    id: "vsp",
    version: "VSP",
    title: "特别企划版本",
    description: "仍在探索中的特别视觉方向，以更自由的构图呈现精英成员的个人气质。",
    note: "当前 1 个展示样例",
    items: [
      { id: "vsp-01", label: "VSP · 01", kind: "image", src: "/templates/web/vsp/vsp_01.jpg" },
    ],
  },
];

export function getEliteBenefits() {
  return eliteBenefits;
}

export function getTemplateCollections() {
  return templateCollections;
}
