/* =====================================================================
 *  YYW · Youthful Yonder Wonders — 可编辑内容数据中心
 *  修改下面的常量即可更新整站内容，无需改动任何 UI 布局代码。
 * ===================================================================== */

/* ---- 站点 / 品牌信息 ---- */
export const SITE = {
  name: "YYW",
  fullName: "Youthful Yonder Wonders",
  cnName: "青遥奇迹",
  tagline: "集结 13+ 主流音游的跨平台竞技先锋",
  subtitle: "以热爱为节拍，以技艺为信仰 —— 一支跨平台音游竞技战队。",
  bilibili: "https://space.bilibili.com/",
  joinQQGroup: "144678827",
  eliteDocUrl: "https://docs.qq.com/",
}

/* ---- 统计数据 ---- */
export const STATS = [
  { label: "成立周年", value: "1", suffix: "周年" },
  { label: "战队成员", value: "276", suffix: "+" },
  { label: "覆盖音游", value: "13", suffix: "+" },
  { label: "联合战队", value: "5", suffix: "+" },
]

/* ---- 常规游戏审核要求 ---- */
export const GAME_AUDITS = [
  { game: "Phigros", requirement: "RKS ≥ 14.0", detail: "需提供存档与游玩录屏，单曲 φ 占比达标。" },
  { game: "Malody", requirement: "Key 模式 Rating ≥ 25", detail: "4K / 6K 任一模式达标，附带成绩截图。" },
  { game: "Maimai", requirement: "Rating ≥ 14500", detail: "DX 框 14.5k 以上，提供水鱼查分页。" },
  { game: "Arcaea", requirement: "潜力值 ≥ 12.00", detail: "需展示 EX+ 通关曲目与回放。" },
  { game: "Chunithm", requirement: "Rating ≥ 16.00", detail: "提供国服 / 日服 Rating 截图。" },
  { game: "osu!", requirement: "PP ≥ 6000", detail: "Standard / Mania 任一模式达标。" },
  { game: "Lanota", requirement: "全 Master 难度 AP 5 首", detail: "附带高难度谱面录屏。" },
  { game: "Cytus II", requirement: "TP ≥ 95% (Lv.15)", detail: "提供 Million Master 记录。" },
  { game: "Rotaeno", requirement: "评级 ≥ 12.50", detail: "需展示陀螺仪操作高难谱面。" },
]

/* ---- 精英审核要求 ---- */
export const ELITE_AUDITS = [
  { game: "Phigros", requirement: "RKS ≥ 15.5", detail: "顶尖存档，多首 16 级 φ 记录。" },
  { game: "Maimai", requirement: "Rating ≥ 15000", detail: "国内顶级框，大师级稳定度。" },
  { game: "Arcaea", requirement: "潜力值 ≥ 12.80", detail: "11+ 难度 PM 表现稳定。" },
  { game: "Chunithm", requirement: "Rating ≥ 16.80", detail: "理论值级别的精度展示。" },
]

/* ---- Vibro 专项特殊评估 ---- */
export const VIBRO_ASSESSMENT = {
  title: "Vibro 专项特殊评估",
  description: "针对高速交互与连打类谱面的专项能力认证，通过者可获得专属标识。",
  items: [
    "240 BPM 持续 16 分交互连打稳定通过",
    "单手 Trill 长段落（≥ 8 秒）精度 ≥ 98%",
    "多押 + Vibro 混合段落零断连",
    "提供未剪辑的完整录屏作为佐证",
    "由两名以上管理员现场复核认证",
  ],
}

/* ---- 管理员排班表 ---- */
export const ADMIN_SCHEDULES = [
  { name: "Aki", role: "队长 / 总管理", time: "全天在线", platform: "QQ / Bilibili" },
  { name: "Luna", role: "审核组长", time: "19:00 – 24:00", platform: "QQ" },
  { name: "Sora", role: "Phigros 审核", time: "20:00 – 23:00", platform: "QQ" },
  { name: "Rin", role: "Maimai 审核", time: "周末 14:00 – 22:00", platform: "QQ" },
  { name: "Kai", role: "活动策划", time: "21:00 – 24:00", platform: "QQ / Discord" },
  { name: "Yuki", role: "头像绘师对接", time: "弹性在线", platform: "QQ" },
]

/* ---- 精英福利 ---- */
export const ELITE_BENEFITS = [
  { title: "专属定制头像", desc: "由战队绘师为精英成员量身打造的高质量定制头像设计。" },
  { title: "视频频道扶持", desc: "官方 Bilibili 频道优先推流，提供剪辑与封面制作支持。" },
  { title: "优先组队权益", desc: "联合赛事与表演赛优先选拔，享专属内部交流席位。" },
  { title: "限定身份标识", desc: "站内与群内的专属精英徽章与称号展示。" },
]

/* ---- 头像画廊模板（每个版本 3 张代表头像）---- */
export const AVATAR_TEMPLATES = [
  {
    version: "v1.0",
    label: "初代设计",
    avatars: [
      { name: "初音 · 节拍", img: "/avatars/v1-a.png" },
      { name: "星屑 · 序章", img: "/avatars/v1-b.png" },
      { name: "回声 · 律动", img: "/avatars/v1-c.png" },
    ],
  },
  {
    version: "v1.75",
    label: "进阶精修",
    avatars: [
      { name: "潮汐 · 谐波", img: "/avatars/v175-a.png" },
      { name: "霓虹 · 流光", img: "/avatars/v175-b.png" },
      { name: "雷击 · 频谱", img: "/avatars/v175-c.png" },
    ],
  },
  {
    version: "v2.0",
    label: "高阶设计",
    avatars: [
      { name: "苍穹 · 光环", img: "/avatars/v2-a.png" },
      { name: "圣咏 · 星云", img: "/avatars/v2-b.png" },
      { name: "鸣翼 · 声波", img: "/avatars/v2-c.png" },
    ],
  },
  {
    version: "v3.0",
    label: "旗舰杰作",
    avatars: [
      { name: "创世 · 极光", img: "/avatars/v3-a.png" },
      { name: "神谕 · 银河", img: "/avatars/v3-b.png" },
      { name: "传说 · 圣铠", img: "/avatars/v3-c.png" },
    ],
  },
]

/* ---- 战队大事记时间线 ---- */
export const TIMELINE_EVENTS = [
  {
    date: "2025.06",
    title: "战队成立",
    desc: "Youthful Yonder Wonders 正式集结，首批核心成员组建跨平台音游竞技体系。",
    tag: "里程碑",
  },
  {
    date: "2025.08",
    title: "XRV 联盟缔结",
    desc: "与 XRV 战队达成战略联盟，开启资源互通与联合训练。",
    tag: "联盟",
  },
  {
    date: "2025.10",
    title: "YYNC × HNC 联合审查",
    desc: "举办 YYNC 与 HNC 联合审查活动，建立跨队伍统一审核标准。",
    tag: "联合活动",
  },
  {
    date: "2026.06",
    title: "成立一周年",
    desc: "战队成员突破 276+，覆盖 13+ 主流音游，举办周年庆典与纪念赛。",
    tag: "周年",
  },
  {
    date: "2026.07",
    title: "ConNecTion 联合赛事",
    desc: "即将开启的多战队联合表演赛，展示跨平台音游竞技的巅峰对决。",
    tag: "即将到来",
    upcoming: true,
  },
]

/* ---- 联系与频道 ---- */
export const CONTACTS = [
  {
    label: "官方 Bilibili",
    handle: "@YYW 音游战队",
    desc: "战队官方频道 · 赛事录像与精彩集锦",
    url: "https://space.bilibili.com/",
    icon: "bilibili",
  },
  {
    label: "队长 · 抖音",
    handle: "@Aki",
    desc: "队长个人日常与音游实况",
    url: "https://www.douyin.com/",
    icon: "douyin",
  },
  {
    label: "队长 · Bilibili",
    handle: "@Aki-Rhythm",
    desc: "队长个人投稿与教学",
    url: "https://space.bilibili.com/",
    icon: "bilibili",
  },
  {
    label: "审核 QQ 群",
    handle: SITE.joinQQGroup,
    desc: "加入审核，开启你的音游竞技之旅",
    url: "#join",
    icon: "qq",
  },
]

/* ---- 导航 ---- */
export const NAV_LINKS = [
  { label: "关于", href: "#about" },
  { label: "加入我们", href: "#join" },
  { label: "精英殿堂", href: "#elite" },
  { label: "头像画廊", href: "#gallery" },
  { label: "大事记", href: "#timeline" },
  { label: "联系我们", href: "#contact" },
]
