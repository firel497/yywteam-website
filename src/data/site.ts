export const siteStats = [
  { value: "2023", label: "ESTABLISHED", caption: "战队成立" },
  { value: "400+", label: "COMMUNITY", caption: "社群成员" },
  { value: "15", label: "ENTRY TRACKS", caption: "入队项目" },
];

export const contactInfo = {
  groupName: "YYW 入队审核群",
  groupNumber: "144678827",
  captainName: "YYW 队长",
  captainQQ: "1512969962",
};

export const socialMedia = [
  {
    id: "bilibili",
    platform: "BILIBILI",
    title: "YYW 官方号",
    description: "关注 YYW 的动态、投稿与成员展示。",
    url: "https://space.bilibili.com/3546773939292161",
  },
  {
    id: "douyin",
    platform: "DOUYIN",
    title: "队长个人号",
    description: "由 YYW 队长运营的半官方展示渠道。",
    url: "https://v.douyin.com/ftWuTdxelCY/",
  },
];

export function getSiteStats() { return siteStats; }
export function getContactInfo() { return contactInfo; }
export function getSocialMedia() { return socialMedia; }
