"use client";

import { useEffect, useRef, useState } from "react";
import { GalleryPrint, OrbitSeal, ScoreLines } from "./ScoreMotion";
import { EliteProof } from "./EliteProof";
import { JoinGuide } from "./JoinGuide";
import { openRuleTicket } from "./rule-ticket";
import { games } from "./game-index";
import { AuditBackground, type AuditTheme } from "./components/AuditBackground";
import { ContactCard } from "./components/ContactCard";
import { auditUpdatedAt, getAuditRules, type AuditGroup } from "./data/audits";
import { getEliteBenefits, getTemplateCollections, type TemplateCollection, type TemplateItem } from "./data/elite";
import { getFaqItems } from "./data/faq";
import { getContactInfo, getSiteStats, getSocialMedia } from "./data/site";

const nav = [
  ["关于 YYW", "#about"], ["审核中心", "#audits"], ["精英计划", "#elite"], ["加入我们", "#join"], ["联系方式", "#contact"],
];

const galleryImages = import.meta.glob<string>("./media/*-{thumb,view}.webp", {
  eager: true, import: "default", query: "?url&no-inline",
});

function galleryImage(item: TemplateItem, size: "thumb" | "view") {
  return galleryImages[`./media/${item.id}-${size}.webp`] ?? (item.kind === "image" ? item.src : undefined);
}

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

function TemplateThumbnail({ item, active, onSelect }: { item: TemplateItem; active: boolean; onSelect: () => void }) {
  const thumbnail = galleryImage(item, "thumb");
  return <button className={active ? "active" : ""} aria-pressed={active} onClick={onSelect}>
    {thumbnail && <img src={thumbnail} alt="" loading="lazy" decoding="async" />}
    <span>{item.label}</span>
    {item.kind === "video" && <em>▶ MOTION</em>}
  </button>;
}

export default function Home() {
  const [auditGroup, setAuditGroup] = useState<AuditGroup>("entry");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const [templateCollectionId, setTemplateCollectionId] = useState<TemplateCollection["id"]>("v3");
  const [selectedTemplateId, setSelectedTemplateId] = useState("v3-01");
  const galleryStage = useRef<HTMLElement>(null);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [paused, setPaused] = useState(() => {
    try { return localStorage.getItem("yyw-motion-paused") === "yes"; } catch { return false; }
  });
  const still = reduceMotion || paused;
  const stageVideo = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (still) stageVideo.current?.pause(); }, [still]);
  function toggleMotion() {
    setPaused(!paused);
    try { localStorage.setItem("yyw-motion-paused", paused ? "no" : "yes"); } catch { /* Storage is optional. */ }
  }
  const stats = getSiteStats();
  const contacts = getContactInfo();
  const socialMedia = getSocialMedia();
  const rules = getAuditRules(auditGroup);
  const auditTheme = auditThemeByGroup[auditGroup];
  const benefits = getEliteBenefits();
  const faqItems = getFaqItems();
  const templateCollections = getTemplateCollections();
  const templateCollection = templateCollections.find((collection) => collection.id === templateCollectionId) ?? templateCollections[0];
  const selectedTemplate = templateCollection.items.find((item) => item.id === selectedTemplateId) ?? templateCollection.items[0];
  const staticTemplates = templateCollection.items.filter((item) => item.kind === "image");
  const motionTemplates = templateCollection.items.filter((item) => item.kind === "video");

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.08 });
    items.forEach((item) => {
      if (item.getBoundingClientRect().top < window.innerHeight) item.classList.add("is-visible");
      else {
        item.classList.add("will-reveal");
        observer.observe(item);
      }
    });
    return () => observer.disconnect();
  }, [auditGroup]);

  useEffect(() => {
    if (!menuOpen) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 681px)");
    const close = () => setMenuOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", dismissOutside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", dismissOutside);
    };
  }, [menuOpen]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let frame = 0;
    function followAvatarLink() {
      cancelAnimationFrame(frame);
      if (!location.hash.startsWith("#avatar-")) return;
      const id = location.hash.slice("#avatar-".length);
      const collection = templateCollections.find(group => group.items.some(item => item.id === id));
      if (!collection) return;
      setTemplateCollectionId(collection.id);
      setSelectedTemplateId(id);
      frame = requestAnimationFrame(() => {
        galleryStage.current?.focus({preventScroll:true});
        galleryStage.current?.scrollIntoView({block:"start", behavior:"instant"});
      });
    }
    // On a cold load the browser can resolve the fragment before React has
    // mounted its target. Same-page links already get native scrolling.
    const landing = document.getElementById(location.hash.slice(1));
    if (location.hash.startsWith("#avatar-")) followAvatarLink();
    else if (landing && window.scrollY === 0) frame = requestAnimationFrame(() => {
      landing.scrollIntoView({block:"start", behavior:"instant"});
    });
    window.addEventListener("hashchange", followAvatarLink);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange",followAvatarLink); };
  }, [templateCollections]);

  function selectGalleryItem(id: string) {
    setSelectedTemplateId(id);
    if (location.hash.startsWith("#avatar-")) history.replaceState(history.state, "", "#avatar-" + id);
  }
  function selectTemplateCollection(id: TemplateCollection["id"]) {
    const nextCollection = templateCollections.find((collection) => collection.id === id);
    if (!nextCollection) return;
    setTemplateCollectionId(id);
    selectGalleryItem(nextCollection.items[0].id);
  }

  return (
    <main data-motion={still ? "still" : "play"}>
      <header className="site-header" ref={header} onKeyDown={event => {
        if (menuOpen && event.key === "Escape") {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}>
        <a className="brand-mark" href="#top" aria-label="YYW 首页"><span>YYW</span><i /></a>
        <button className="menu-button" ref={menuButton} onClick={() => setMenuOpen(!menuOpen)}
          aria-controls="site-nav" aria-expanded={menuOpen} aria-label={menuOpen ? "关闭导航" : "打开导航"}><span /><span /></button>
        <nav id="site-nav" className={menuOpen ? "nav is-open" : "nav"} aria-label="主导航">
          {nav.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </nav>
        <a className="header-cta" href="#contact">JOIN US <span>↗</span></a>
      </header>

      <section className="hero" id="top">
        <div className="hero-art" aria-hidden="true" />
        <div className="hero-frost" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy" data-reveal>
          <div className="status-pill"><i /> YYW 正在重启 <span>REBUILDING · 2026</span></div>
          <p className="hero-kicker">YOUTHFUL YONDER WONDERS</p>
          <h1><span>YYW</span><span>Team</span></h1>
          <p className="hero-intro">综合型音游战队与玩家社群。我们相信实力不只存在于排名里，也存在于每一次被看见、被连接和继续成长的机会中。</p>
          <div className="hero-actions"><a className="button button-dark" href="#audits">查看审核条件 <span>↓</span></a><a className="button button-ghost" href="#join">加入 YYW <span>↗</span></a></div>
        </div>
        <OrbitSeal paused={paused} reduced={reduceMotion} onPause={toggleMotion} />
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
        <div className="statement" data-reveal><ScoreLines mode="statement" still={still} /><span>OUR DIRECTION</span><p>保持好奇，彼此连接，<br />一起走向更远的地方。</p><i>YYW / 2026</i></div>
      </section>

      <section className="audits section" id="audits" data-audit-theme={auditTheme}>
        <AuditBackground theme={auditTheme} />
        <div className="audit-content">
          <div className="section-label light" data-reveal><span>02</span> AUDIT CENTER</div>
          <div className="audit-heading" data-reveal><div><p>找到你的入口</p><h2>审核中心</h2></div><p>选择考核类别，查看每款游戏的当前标准。未达到条件的玩家也可以加入审核群等待或继续提升。</p></div>
          <form className="game-departure" action="/audits/#game-compare" method="get">
            <label htmlFor="home-game">按游戏对照考核</label>
            <div className="game-departure-fields">
              <select id="home-game" name="game" defaultValue="" required>
                <option value="" disabled>选择你玩的游戏</option>
                {games.map(game => <option key={game.key} value={game.key}>{game.name}</option>)}
              </select>
              <button type="submit">查看对照 <span aria-hidden="true">→</span></button>
            </div>
            <a className="audit-contact-link" href="/audits/">按游戏搜索全部考核 →</a>
          </form>
          <div className="audit-switch" role="group" aria-label="审核类型">
            <button className={auditGroup === "entry" ? "active" : ""} aria-pressed={auditGroup === "entry"} onClick={() => setAuditGroup("entry")}>入队考核</button>
            <button className={auditGroup !== "entry" ? "active" : ""} aria-pressed={auditGroup !== "entry"} onClick={() => setAuditGroup("elite-general")}>精英考核</button>
          </div>
          {auditGroup !== "entry" && <div className="audit-sub-switch" role="group" aria-label="精英考核类型">
            <button className={auditGroup === "elite-general" ? "active" : ""} aria-pressed={auditGroup === "elite-general"} onClick={() => setAuditGroup("elite-general")}>综合考核</button>
            <button className={auditGroup === "elite-special" ? "active" : ""} aria-pressed={auditGroup === "elite-special"} onClick={() => setAuditGroup("elite-special")}>单项考核</button>
          </div>}
          <div className="audit-meta" data-reveal><div><span>{groupCopy[auditGroup].eyebrow}</span><h3>{groupCopy[auditGroup].title}</h3></div><p>{groupCopy[auditGroup].description}</p><div className="audit-signature"><ScoreLines mode={auditTheme} still={still} /><small>LAST UPDATED · {auditUpdatedAt}</small></div></div>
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
                  <div className="rule-actions">
                    <a className="audit-contact-link" href="#review-group">查看审核群号 ↓</a>
                    <a className="audit-contact-link" href={"/audits/#" + rule.id}>此项链接</a>
                    <button type="button" className="ticket-trigger" aria-haspopup="dialog" onClick={event => openRuleTicket(rule, event.currentTarget)}>生成条件票</button>
                  </div>
                </div>
              </details>)}
            </div>
          ) : (
            <div className="audit-grid">
              {rules.map((rule, index) => <details className="audit-card" key={rule.id} data-reveal ref={openDetailsOnMount}>
                <summary className="audit-game"><span className="audit-index">{String(index + 1).padStart(2, "0")}</span><h4>{rule.game}</h4><span className="audit-toggle" aria-hidden="true">+</span></summary>
                <div className="audit-conditions">
                  <span className="condition-label">{rule.matchMode === "any" ? "满足任一条件" : "通过条件"}</span>
                  <ul>{rule.conditions.map((condition) => <li key={condition}>{condition}</li>)}</ul>
                  {rule.note && <p className="rule-note">注：{rule.note}</p>}
                  <div className="rule-actions">
                    <a className="audit-contact-link" href="#review-group">查看审核群号 ↓</a>
                    <a className="audit-contact-link" href={"/audits/#" + rule.id}>此项链接</a>
                    <button type="button" className="ticket-trigger" aria-haspopup="dialog" onClick={event => openRuleTicket(rule, event.currentTarget)}>生成条件票</button>
                  </div>
                </div>
              </details>)}
            </div>
          )}
          <p className="audit-disclaimer">原型中的审核规则来自当前 PRD；带“待确认”内容上线前需再次核对。</p>
        </div>
      </section>

      <section className="elite-program section" id="elite">
        <div className="elite-glow" aria-hidden="true" />
        <div className="section-label light" data-reveal><span>03</span> ELITE PROGRAM</div>
        <div className="elite-layout">
          <div className="elite-intro" data-reveal>
            <p>MORE THAN A TITLE</p>
            <h2>让努力被看见，<br /><span>也让作品走向更远。</span></h2>
            <div className="elite-intro-copy">
              <p>YYW 的精英身份不只代表成绩，也意味着更多创作、表达和被看见的机会。</p>
            </div>
          </div>
          <EliteProof still={still} />
          <div className="benefit-list">
            {benefits.map((benefit, index) => <article key={benefit.id} data-reveal>
              <span className="benefit-index">{String(index + 1).padStart(2, "0")}</span>
              <div><small>{benefit.eyebrow}</small><h3>{benefit.title}</h3><p>{benefit.description}</p>{benefit.links && <div className="benefit-links">{benefit.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} <span>↗</span></a>)}</div>}</div>
              {benefit.status && <em>{benefit.status}</em>}
            </article>)}
          </div>
        </div>
      </section>

      <section className="templates-section section" id="templates">
        <div className="section-label" data-reveal><span>04</span> AVATAR ARCHIVE</div>
        <div className="templates-heading" data-reveal>
          <div><p>YYW ELITE IDENTITY</p><h2>每一版头像，<br />都是一次被看见的开始。</h2></div>
          <p>从经典动态版本到现行设计，头像模板记录着 YYW 对成员身份表达的持续探索。</p>
        </div>
        <div className="template-tabs" role="group" aria-label="头像模板版本" data-reveal>
          {templateCollections.map((collection) => <button key={collection.id} aria-pressed={templateCollection.id === collection.id} className={templateCollection.id === collection.id ? "active" : ""} onClick={() => selectTemplateCollection(collection.id)}><span>{collection.version}</span><small>{collection.title}</small></button>)}
        </div>
        <div className="template-showcase" data-reveal>
          <figure className="template-stage" id={"avatar-" + selectedTemplate.id} ref={galleryStage} tabIndex={-1} aria-label={selectedTemplate.label + " 头像预览"}>
            <div className="template-media-frame">
              {selectedTemplate.kind === "video" ? <video key={selectedTemplate.id} ref={stageVideo} src={selectedTemplate.src}
                poster={galleryImage(selectedTemplate, "thumb")} muted loop playsInline controls autoPlay={!still}
                preload="metadata" aria-label={`${selectedTemplate.label} 动态头像展示`} /> :
                <GalleryPrint src={galleryImage(selectedTemplate, "view") ?? selectedTemplate.src} label={`${selectedTemplate.label} 精英头像展示`} still={still} />}
            </div>
          </figure>
          <aside className="template-browser">
            <header><div><span>{templateCollection.version}</span><h3>{templateCollection.title}</h3></div><small>{templateCollection.note}</small></header>
            <p>{templateCollection.description}</p>
            {templateCollection.id === "v2" ? <div className="template-thumb-groups">
              <section className="template-thumbnail-group">
                <div className="template-group-label"><span>静态头像</span><i /><small>STATIC · {staticTemplates.length}</small></div>
                <div className="template-thumbnails">{staticTemplates.map((item) => <TemplateThumbnail key={item.id} item={item} active={selectedTemplate.id === item.id} onSelect={() => selectGalleryItem(item.id)} />)}</div>
              </section>
              <section className="template-thumbnail-group">
                <div className="template-group-label"><span>动态头像</span><i /><small>MOTION · {motionTemplates.length}</small></div>
                <div className="template-thumbnails">{motionTemplates.map((item) => <TemplateThumbnail key={item.id} item={item} active={selectedTemplate.id === item.id} onSelect={() => selectGalleryItem(item.id)} />)}</div>
              </section>
            </div> : <div className="template-thumbnails">{templateCollection.items.map((item) => <TemplateThumbnail key={item.id} item={item} active={selectedTemplate.id === item.id} onSelect={() => selectGalleryItem(item.id)} />)}</div>}
          </aside>
        </div>
        <p className="template-archive-note">V1 / V1.5 / V1.75 已停止使用，暂不纳入当前模板展示。</p>
      </section>

      <section className="join section" id="join">
        <div className="section-label" data-reveal><span>05</span> HOW TO JOIN</div>
        <div className="join-heading" data-reveal><p>从了解，到成为我们的一员。</p><h2>五步加入 YYW</h2></div>
        <JoinGuide still={still} />
        <p className="join-note">未达到条件？你仍可以留在审核群等待、候补，或继续提升。正式群号不会公开，仅在审核通过后邀请加入。</p>
      </section>

      <section className="faq section" id="faq">
        <div className="section-label" data-reveal><span>06</span> FREQUENTLY ASKED</div>
        <div className="faq-layout">
          <div className="faq-intro" data-reveal>
            <p>GOOD TO KNOW</p>
            <h2>加入之前，<br />你可能还想知道。</h2>
            <div><p>这里整理了关于加入、审核与精英权益的常见问题。具体审核提交方式仍以审核群内说明为准。</p><a href="#contact">还有疑问？联系 YYW <span>↗</span></a></div>
          </div>
          <div className="faq-list">
            {faqItems.map((item, index) => <details className="faq-item" key={item.id} ref={index === 0 ? openDetailsOnMount : undefined} data-reveal>
              <summary><span>{String(index + 1).padStart(2, "0")}</span><h3>{item.question}</h3><i aria-hidden="true">+</i></summary>
              <div className="faq-answer"><p>{item.answer}</p></div>
            </details>)}
          </div>
        </div>
      </section>

      <section className="contact section" id="contact">
        <div className="contact-glow" aria-hidden="true" />
        <div className="section-label light" data-reveal><span>07</span> CONTACT</div>
        <div className="contact-heading" data-reveal><p>准备好了吗？</p><h2>下一段旅程，<br />从这里开始。</h2></div>
        <div className="contact-grid">
          <ContactCard id="review-group" caption="REVIEW GROUP · 占位信息" name={contacts.groupName}
            numberLabel="审核群号" value={contacts.groupNumber} />
          <ContactCard id="captain-contact" caption="CAPTAIN · 占位信息" name={contacts.captainName}
            numberLabel="队长 QQ" value={contacts.captainQQ} />
        </div>
        <div className="social-showcase" data-reveal>
          <div className="social-showcase-heading"><span>FIND US ONLINE</span><p>关注 YYW 的公开动态与成员展示。</p></div>
          <div className="social-card-grid">{socialMedia.map((social) => <a className="social-card" key={social.id} href={social.url} target="_blank" rel="noreferrer"><span>{social.platform}</span><h3>{social.title}</h3><p>{social.description}</p><i>访问主页 <b>↗</b></i></a>)}</div>
        </div>
      </section>

      <footer><div><span>YYW</span><p>Youthful Yonder Wonders</p></div><p>© 2026 YYW TEAM<br />MADE FOR EVERY POSSIBILITY.</p><a href="#top">BACK TO TOP ↑</a></footer>
    </main>
  );
}
