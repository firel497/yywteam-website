export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const faqItems: FaqItem[] = [
  {
    id: "about-yyw",
    question: "YYW 是一支怎样的战队？",
    answer: "YYW 是一支综合型音游战队与玩家社群，覆盖多款音游。我们重视竞技水平，也重视成员之间的社交、归属、创作与成长。",
  },
  {
    id: "how-to-join",
    question: "如何申请加入 YYW？",
    answer: "先在审核中心找到对应游戏的入队条件，再搜索并加入审核群，按照群内说明提交成绩或完成审核。通过后，管理员会邀请你进入正式群。",
  },
  {
    id: "not-qualified",
    question: "还没有达到入队条件，可以加入审核群吗？",
    answer: "可以。暂时未达到条件的玩家可以留在审核群等待、候补或继续提升，达到要求后再按群内流程参加审核。",
  },
  {
    id: "audit-types",
    question: "入队考核、综合精英考核和单项精英考核有什么区别？",
    answer: "入队考核用于申请成为 YYW 正式成员；综合精英考核面向整体实力达到更高标准的成员；单项精英考核属于精英考核，面向特定键型或专项能力突出的玩家。",
  },
  {
    id: "official-group",
    question: "为什么网站不公开正式群号？",
    answer: "审核群与正式群分开。正式群仅在审核通过后由管理员邀请加入，因此网站只公开审核群联系方式，不提供正式群号或直接加入入口。",
  },
  {
    id: "rule-updates",
    question: "网站上的审核条件会更新吗？",
    answer: "会。审核规则会根据战队实际情况调整，页面会显示当前规则的最后更新时间。准备参加审核时，请以网站和审核群内的最新说明为准。",
  },
  {
    id: "elite-benefits",
    question: "通过精英考核后可以获得什么？",
    answer: "精英成员可免费制作专属头像，获得向 YYW 官方账号投稿的机会。未来网站完善后，最具代表性的精英成员还有机会进入 YYW 网站名人堂。页面中的头像为展示样例，具体制作方式以群内说明为准。",
  },
];

export function getFaqItems() {
  return faqItems;
}
