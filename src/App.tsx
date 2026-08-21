"use client";

import { useEffect, useState } from "react";
import { AuditBackground, type AuditTheme } from "./components/AuditBackground";
import { auditUpdatedAt, getAuditRules, type AuditGroup } from "./data/audits";
import { getContactInfo, getSiteStats } from "./data/site";

const nav = [
  ["关于 YYW", "#about"], ["审核中心", "#audits"], ["加入我们", "#join"], ["联系方式", "#contact"],
];

const groupCopy: Record<AuditGroup, { eyebrow: string; title: string; description: string }> = {
  entry: { eyebrow: "ENTRY AUDIT", title: "入队考核", description: "达成对应游戏中的条件即可申请入队；标注“任一”的项目只需满足其中一项。" },
  "elite-general": { eyebrow: "ELITE · GENERAL", title: "综合考核", description: "面向更高水平成员的综合精英标准；标注“同时”的项目需满足全部条件。" },
  "elite-special": { eyebrow: "ELITE · SPECIALTY", title: "单项考核", description: "单项考核属于精英考核，面向在特定键型或专项能力上表现突出的玩家。" },
};

const auditThemeByGroup: Record<AuditGroup, AuditTheme> = {
  entry: "entry",
  "elite-general": "elite",
  "elite-special": "special",
};

function openDetailsOnMount(element: HTMLDetailsElement | null) {
  if (element && element.dataset.initialized !== "true") {
    element.open = true;
    element.dataset.initialized = "true";
  }
}

export default function Home() {
  const [auditGroup, setAuditGroup] = useState<AuditGroup>("entry");
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const stats = getSiteStats();
  const contacts = getContactInfo();
  const rules = getAuditRules(auditGroup);
  const auditTheme = auditThemeByGroup[auditGroup];

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    }), { threshold: 0.12 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [auditGroup]);

  function copy(value: string, key: string) {
    setCopied(key);
    const fallback = () => {
      const field = document.createElement("textarea");
      field.value = value;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(fallback);
    } else {
      fallback();
    }
    window.setTimeout(() => setCopied(null), 1800);
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand-mark" href="#top" aria-label="YYW 首页"><span>YYW</span><i /></a>
        <nav className={menuOpen ? "nav is-open" : "nav"} aria-label="主导航">
          {nav.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </nav>
        <a className="header-cta" href="#contact">JOIN US <span>↗</span></a>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="打开导航"><span /><span /></button>
      </header>

      <section className="hero" id="top">
        <div className="hero-art" aria-hidden="true" />
        <div className="hero-frost" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="orb orb-one" aria-hidden="true" /><div className="orb orb-two" aria-hidden="true" /><div className="orb orb-three" aria-hidden="true" />
        <div className="hero-copy" data-reveal>
          <div className="status-pill"><i /> YYW 正在重启 <span>REBUILDING · 2026</span></div>
          <p className="hero-kicker">YOUTHFUL YONDER WONDERS</p>
          <h1><span>YYW</span><span>Team</span></h1>
          <p className="hero-intro">综合型音游战队与玩家社群。我们相信实力不只存在于排名里，也存在于每一次被看见、被连接和继续成长的机会中。</p>
          <div className="hero-actions"><a className="button button-dark" href="#audits">查看审核条件 <span>↓</span></a><a className="button button-ghost" href="#join">加入 YYW <span>↗</span></a></div>
        </div>
        <div className="logo-stage" data-reveal>
          <div className="logo-halo" />
          <img src="/brand/YYW_Logo.png" alt="YYW Team 标志" />
          <p>YOUTHFUL<br />YONDER WONDERS</p>
        </div>
        <div className="hero-stats">
          {stats.map((stat, i) => <div key={stat.label}><small>0{i + 1}</small><strong>{stat.value}</strong><span>{stat.label}</span></div>)}
        </div>
        <p className="scroll-note">SCROLL TO DISCOVER <span>↓</span></p>
      </section>

      <section className="about section" id="about">
        <div className="section-label" data-reveal><span>01</span> ABOUT YYW</div>
        <div className="about-layout">
          <h2 data-reveal>不只是一支战队。<br /><span>是彼此看见的地方。</span></h2>
          <div className="about-copy" data-reveal><p>YYW 成立于 2023 年 12 月 9 日，从零资源开始，逐渐连接起数百位来自不同音游的玩家、创作者与高水平成员。</p><p>我们重视竞技，也同样重视社交、归属与成长。现在，YYW 正在重新出发，为更多尚未被看见的人留下一块可以发光的位置。</p><div className="about-tags"><span>综合型战队</span><span>玩家社群</span><span>创作与展示</span></div></div>
        </div>
        <div className="statement" data-reveal><span>OUR DIRECTION</span><p>保持好奇，彼此连接，<br />一起走向更远的地方。</p><i>YYW / 2026</i></div>
      </section>

      <section className="audits section" id="audits" data-audit-theme={auditTheme}>
        <AuditBackground theme={auditTheme} />
        <div className="audit-content">
          <div className="section-label light" data-reveal><span>02</span> AUDIT CENTER</div>
          <div className="audit-heading" data-reveal><div><p>找到你的入口</p><h2>审核中心</h2></div><p>选择考核类别，查看每款游戏的当前标准。未达到条件的玩家也可以加入审核群等待或继续提升。</p></div>
          <div className="audit-switch" role="tablist" aria-label="审核类型">
            <button className={auditGroup === "entry" ? "active" : ""} aria-selected={auditGroup === "entry"} onClick={() => setAuditGroup("entry")}>入队考核</button>
            <button className={auditGroup !== "entry" ? "active" : ""} aria-selected={auditGroup !== "entry"} onClick={() => setAuditGroup("elite-general")}>精英考核</button>
          </div>
          {auditGroup !== "entry" && <div className="audit-sub-switch" role="tablist" aria-label="精英考核类型">
            <button className={auditGroup === "elite-general" ? "active" : ""} aria-selected={auditGroup === "elite-general"} onClick={() => setAuditGroup("elite-general")}>综合考核</button>
            <button className={auditGroup === "elite-special" ? "active" : ""} aria-selected={auditGroup === "elite-special"} onClick={() => setAuditGroup("elite-special")}>单项考核</button>
          </div>}
          <div className="audit-meta" data-reveal><div><span>{groupCopy[auditGroup].eyebrow}</span><h3>{groupCopy[auditGroup].title}</h3></div><p>{groupCopy[auditGroup].description}</p><small>LAST UPDATED · {auditUpdatedAt}</small></div>
          {auditGroup === "elite-special" ? (
            <div className="special-audit-list">
              {rules.map((rule, index) => <details className="special-audit-panel" key={rule.id} data-reveal ref={openDetailsOnMount}>
                <summary className="special-audit-heading">
                  <span className="audit-index">{String(index + 1).padStart(2, "0")}</span>
                  <div><h4>{rule.game}</h4>{rule.instruction && <p>{rule.instruction}</p>}</div>
                  <span className="audit-toggle" aria-hidden="true">+</span>
                </summary>
                <div className="special-condition-grid">
                  {rule.conditionColumns?.map((column) => <section className="special-condition-column" key={column.title}>
                    <h5>{column.title}</h5>
                    <ul>{column.conditions.map((condition) => <li key={condition}>{condition}</li>)}</ul>
                  </section>)}
                </div>
              </details>)}
            </div>
          ) : (
            <div className="audit-grid">
              {rules.map((rule, index) => <details className="audit-card" key={rule.id} data-reveal ref={openDetailsOnMount}>
                <summary className="audit-game"><span className="audit-index">{String(index + 1).padStart(2, "0")}</span><h4>{rule.game}</h4><span className="audit-toggle" aria-hidden="true">+</span></summary>
                <div className="audit-conditions"><span className="condition-label">{rule.matchMode === "any" ? "满足任一条件" : "通过条件"}</span><ul>{rule.conditions.map((condition) => <li key={condition}>{condition}</li>)}</ul>{rule.note && <p className="rule-note">注：{rule.note}</p>}</div>
              </details>)}
            </div>
          )}
          <p className="audit-disclaimer">原型中的审核规则来自当前 PRD；带“待确认”内容上线前需再次核对。</p>
        </div>
      </section>

      <section className="join section" id="join">
        <div className="section-label" data-reveal><span>03</span> HOW TO JOIN</div>
        <div className="join-heading" data-reveal><p>从了解，到成为我们的一员。</p><h2>五步加入 YYW</h2></div>
        <div className="steps">
          {[ ["01","查看条件","找到你所玩游戏的入队考核标准。"], ["02","加入审核群","通过公开群号搜索并加入审核群。"], ["03","提交成绩","按群内说明提交截图或完成审核。"], ["04","等待审核","管理员确认成绩并告知审核结果。"], ["05","正式加入","通过后，由管理员邀请进入正式群。"] ].map(([num,title,text]) => <article key={num} data-reveal><span>{num}</span><div className="step-dot" /><h3>{title}</h3><p>{text}</p></article>)}
        </div>
        <p className="join-note">未达到条件？你仍可以留在审核群等待、候补，或继续提升。正式群号不会公开，仅在审核通过后邀请加入。</p>
      </section>

      <section className="contact section" id="contact">
        <div className="contact-glow" aria-hidden="true" />
        <div className="section-label light" data-reveal><span>04</span> CONTACT</div>
        <div className="contact-heading" data-reveal><p>准备好了吗？</p><h2>下一段旅程，<br />从这里开始。</h2></div>
        <div className="contact-grid">
          <article data-reveal><span>REVIEW GROUP · 占位信息</span><h3>{contacts.groupName}</h3><p>QQ群号 · {contacts.groupNumber}</p><button onClick={() => copy(contacts.groupNumber, "group")}>{copied === "group" ? "已复制群号 ✓" : "复制审核群号"} <i>↗</i></button></article>
          <article data-reveal><span>CAPTAIN · 占位信息</span><h3>{contacts.captainName}</h3><p>QQ · {contacts.captainQQ}</p><button onClick={() => copy(contacts.captainQQ, "captain")}>{copied === "captain" ? "已复制 QQ ✓" : "复制队长 QQ"} <i>↗</i></button></article>
        </div>
        <div className="social-row" data-reveal><span>FIND US ONLINE</span><a href="#contact">BILIBILI · 待补充 ↗</a><a href="#contact">DOUYIN · 待补充 ↗</a></div>
      </section>

      <footer><div><span>YYW</span><p>Youthful Yonder Wonders</p></div><p>© 2026 YYW TEAM<br />MADE FOR EVERY POSSIBILITY.</p><a href="#top">BACK TO TOP ↑</a></footer>
    </main>
  );
}
