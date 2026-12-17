"use client";

import { useEffect, useRef, useState } from "react";
import { Wordmark, Arrow, Sky, Crest } from "./OrbitSky";
import { GalleryPrint } from "./ScoreMotion";
import { bindPaletteSwitch } from "./palette";
import { Atrium } from "./Atrium";
import { AuditDesk } from "./AuditDesk";
import { Screening } from "./Screening";
import { PrintComparison } from "./PrintComparison";
import { EliteProof } from "./EliteProof";
import { JoinGuide } from "./JoinGuide";
import { ContactCard } from "./components/ContactCard";
import { getEliteBenefits, getTemplateCollections, type TemplateCollection, type TemplateItem } from "./data/elite";
import { FaqAnswers, FaqIndex } from "./FaqAnswers";
import { getContactInfo, getSiteStats, getSocialMedia } from "./data/site";

import { Chapter, nav } from "./Chapters";

const galleryImages = import.meta.glob<string>("./media/*-{thumb,view}.webp", {
  eager: true, import: "default", query: "?url&no-inline",
});

function galleryImage(item: TemplateItem, size: "thumb" | "view") {
  return galleryImages[`./media/${item.id}-${size}.webp`] ?? (item.kind === "image" ? item.src : undefined);
}

function TemplateThumbnail({ item, active, onSelect }: { item: TemplateItem; active: boolean; onSelect: (id: string) => void }) {
  const thumbnail = galleryImage(item, "thumb");
  return <button className={active ? "active" : ""} aria-label={item.label} aria-pressed={active} onClick={() => onSelect(item.id)}>
    {thumbnail && <img src={thumbnail} alt="" loading="lazy" decoding="async" />}
    <span>{item.label.replace("MOTION ", "▶ ")}</span>
  </button>;
}

export default function Home() {
  const [screening, setScreening] = useState<TemplateItem | null>(null);
  const [comparison, setComparison] = useState<TemplateItem | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const [initialAvatar] = useState(() => {
    const collections = getTemplateCollections();
    const id = location.hash.slice("#avatar-".length);
    const collection = collections.find(group => group.items.some(item => item.id === id));
    return collection ? { group: collection.id, id } : { group: collections[0].id, id: collections[0].items[0].id };
  });
  const [templateCollectionId, setTemplateCollectionId] = useState<TemplateCollection["id"]>(initialAvatar.group);
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialAvatar.id);
  const galleryStage = useRef<HTMLElement>(null);
  const swipeStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [paused, setPaused] = useState(() => {
    try { return localStorage.getItem("yyw-motion-paused") === "yes"; } catch { return false; }
  });
  const still = reduceMotion || paused;
  const [opened, setOpened] = useState(still);
  useEffect(() => { if (still) setOpened(true); }, [still]);
  const stageVideo = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (still) stageVideo.current?.pause(); }, [still]);
  function toggleMotion() {
    setPaused(!paused);
    try { localStorage.setItem("yyw-motion-paused", paused ? "no" : "yes"); } catch { /* Storage is optional. */ }
  }
  const stats = getSiteStats();
  const contacts = getContactInfo();
  const socialMedia = getSocialMedia();
  const benefits = getEliteBenefits();
  const templateCollections = getTemplateCollections();
  const templateCollection = templateCollections.find((collection) => collection.id === templateCollectionId) ?? templateCollections[0];
  const selectedTemplate = templateCollection.items.find((item) => item.id === selectedTemplateId) ?? templateCollection.items[0];
  const printIndex = templateCollection.items.findIndex(item => item.id === selectedTemplate.id);
  const shiftPrint = (step: number) => {
    const items = templateCollection.items;
    selectGalleryItem(items[(printIndex + step + items.length) % items.length].id);
  };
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
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 901px)");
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

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("main > section[id]")];
    const links = [...document.querySelectorAll<HTMLAnchorElement>("#site-nav a")];
    let frame = 0;
    function update() {
      frame = 0;
      const threshold = Math.min(innerHeight * .36, 280);
      let current = "top";
      for (const section of sections) {
        if (section.getBoundingClientRect().top > threshold) break;
        current = section.id;
      }
      for (const link of links) {
        if (link.hash === "#" + current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      if (header.current) {
        header.current.dataset.onCover = String(scrollY < 32);
        header.current.style.setProperty("--progress", String(scrollY / Math.max(1,document.documentElement.scrollHeight - innerHeight)));
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  function selectGalleryItem(id: string) {
    setSelectedTemplateId(id);
    if (location.hash.startsWith("#avatar-")) history.replaceState(history.state, "", "#avatar-" + id);
  }
  function followScreening(print: TemplateItem) {
    const collection = templateCollections.find(group => group.items.includes(print));
    if (collection) {
      setTemplateCollectionId(collection.id);
      selectGalleryItem(print.id);
    }
  }
  function previewThumbnail(id: string) {
    selectGalleryItem(id);
    const stage = galleryStage.current;
    if (!stage) return;
    const bounds = stage.getBoundingClientRect();
    if (bounds.bottom < innerHeight * .5 || bounds.top >= innerHeight) {
      stage.focus({ preventScroll: true });
      stage.scrollIntoView({ block: "start", behavior: still ? "instant" : "smooth" });
    }
  }
  function selectTemplateCollection(id: TemplateCollection["id"]) {
    const nextCollection = templateCollections.find((collection) => collection.id === id);
    if (!nextCollection) return;
    setTemplateCollectionId(id);
    selectGalleryItem(nextCollection.items[0].id);
  }

  return (
    <main data-motion={still ? "still" : "play"}>
      <header className="site-header" data-on-cover="true" ref={header} onKeyDown={event => {
        if (menuOpen && event.key === "Escape") {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}>
        <a className="brand-mark" href="#top" aria-label="YYW 首页" onClick={() => setMenuOpen(false)}><Wordmark /></a>
        <button className="menu-button" ref={menuButton} onClick={() => setMenuOpen(!menuOpen)}
          aria-controls="site-nav" aria-expanded={menuOpen} aria-label={menuOpen ? "关闭导航" : "打开导航"}><span /><span /></button>
        <nav id="site-nav" className={menuOpen ? "nav is-open" : "nav"} aria-label="主导航">
          {nav.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </nav>
        <button className="palette-switch" type="button" ref={bindPaletteSwitch} aria-label="切换配色" />
        {!reduceMotion && <button className="motion-toggle" onClick={toggleMotion} aria-label={paused ? "播放页面动效" : "暂停页面动效"} title={paused ? "播放页面动效" : "暂停页面动效"}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="currentColor">
            <path d={paused ? "M5 2.5 15 9 5 15.5Z" : "M4 3h3v12H4zM11 3h3v12h-3z"} />
          </svg>
        </button>}
        <a className="header-cta" href="#contact" onClick={() => setMenuOpen(false)}>联系战队 <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero" id="top" data-opened={opened || undefined}>
        <div className="hero-art" aria-hidden="true" onAnimationEnd={() => setOpened(true)} />
        <div className="hero-wash" aria-hidden="true" />
        <div className="score-rail" aria-hidden="true"><i /><i /><i /><i /></div>
        <h1 className="hero-identity" lang="en" aria-label="YYW · Youthful Yonder Wonders">
          <span className="hero-monogram"><Wordmark cover /></span>
          <span className="hero-name"><span>Youthful</span> <span>Yonder</span> <span>Wonders</span></span>
        </h1>
        <div className="hero-message">
          <p className="hero-lede">
            <span><span className="sr-only">综合型</span>音游战队</span>
            <svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor">
              <path d="M0 1 15 9v6L2 8zm32 0L17 9v6l13-7zM3 11l12 6v6L5 18zm26 0-12 6v6l10-5zM7 21l8 4v6l-6-3zm18 0-8 4v6l6-3z" />
            </svg>
            <span><span className="sr-only">与</span>玩家社群</span>
          </p>
          <p className="hero-intro">从第一次通关，到下一次刷新纪录。<br />在 YYW，遇见和你一样热爱音游的人。</p>
          <div className="hero-actions"><a className="button button-dark" href="#audits">查看审核条件 <Arrow down /></a><a className="button button-ghost" href="#join">加入 YYW <Arrow /></a></div>
        </div>
        <Atrium still={still} />
        <div className="hero-ledger">
          <div className="ledger-stats">{stats.map(stat => <div key={stat.label}><strong>{stat.value}</strong><span>{stat.caption}</span></div>)}</div>
          <a href="#about">认识 YYW <Arrow down /></a>
        </div>
      </section>

      <section className="about section" id="about">
        <Chapter id="about" />
        <div className="community-spread">
          <div className="community-story" data-reveal>
            <h2>不只是一支战队。<br /><em>是彼此看见的地方。</em></h2>
            <p>2023 年 12 月 9 日，YYW 从零开始。来自不同音游的玩家、创作者与高水平成员，在这里相遇。</p>
            <p>我们重视竞技，也重视社交、归属与成长。现在，YYW 正在重新出发，为更多尚未被看见的人留下一块可以发光的位置。</p>
          </div>
          <figure className="community-prints" data-reveal>
            <div>{["v3-04","v2-03","vsp-01"].map(id => {
              const collection = templateCollections.find(group => group.items.some(item => item.id === id))!;
              const sample = collection.items.find(item => item.id === id)!;
              return <a key={id} href={"#avatar-" + id} aria-label={"查看头像样张 " + sample.label}>
                <img src={galleryImage(sample,"view")} alt="" loading="lazy" decoding="async" />
                <span>{collection.version}<b aria-hidden="true">↗</b></span>
              </a>;
            })}</div>
            <figcaption>YYW 精英头像选集 <a href="#templates">查看图册 →</a></figcaption>
          </figure>
        </div>
      </section>

      <AuditDesk />

      <section className="elite-program section" id="elite">
        <div className="elite-glow" aria-hidden="true" />
        <Chapter id="elite" />
        <div className="elite-layout">
          <div className="elite-intro" data-reveal>
            <h2>让努力被看见，<br /><span>也让作品走向更远。</span></h2>
            <div className="elite-intro-copy">
              <p>通过精英考核，可以定制成员头像，也可以向官方账号投稿自己的成绩与作品。</p>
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
        <Chapter id="templates" />
        <div className="templates-heading" data-reveal>
          <div><h2>精英头像图册</h2></div>
          <p>三版精英头像，支持全屏放映与原图对照。切换到 V2 还可以观看动态头像。</p>
        </div>
        <div className="template-tabs" role="group" aria-label="头像模板版本" data-reveal>
          {templateCollections.map((collection) => <button key={collection.id} aria-pressed={templateCollection.id === collection.id} className={templateCollection.id === collection.id ? "active" : ""} onClick={() => selectTemplateCollection(collection.id)}><span>{collection.version}</span><small>{collection.title}</small></button>)}
        </div>
        <div className="template-showcase" data-reveal>
          <figure className="template-stage" id={"avatar-" + selectedTemplate.id} ref={galleryStage} tabIndex={0} aria-label={selectedTemplate.label + " 头像预览"}
            onKeyDown={event => {
              if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                shiftPrint(event.key === "ArrowLeft" ? -1 : 1);
              }
            }}>
            <div className="template-media-frame" data-swipe={selectedTemplate.kind === "image"}
              onPointerDown={event => {
                if (!event.isPrimary || event.pointerType === "mouse" || selectedTemplate.kind === "video") return;
                swipeStart.current = { id:event.pointerId, x:event.clientX, y:event.clientY };
              }}
              onPointerCancel={() => { swipeStart.current = null; }}
              onPointerUp={event => {
                const start = swipeStart.current;
                if (!start || start.id !== event.pointerId) return;
                swipeStart.current = null;
                const dx = event.clientX - start.x;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.4) {
                  shiftPrint(dx < 0 ? 1 : -1);
                }
              }}>
              {selectedTemplate.kind === "video" ? <video key={selectedTemplate.id} ref={stageVideo} src={selectedTemplate.src}
                poster={galleryImage(selectedTemplate, "thumb")} muted loop playsInline controls autoPlay={!still}
                preload="metadata" aria-label={`${selectedTemplate.label} 动态头像展示`} /> :
                <GalleryPrint src={galleryImage(selectedTemplate, "view") ?? selectedTemplate.src} label={`${selectedTemplate.label} 精英头像展示`} still={still || Boolean(screening)} />}
            </div>
            <figcaption className="archive-transport">
              <span aria-live="polite">{selectedTemplate.label}</span>
              {selectedTemplate.kind === "image" && <button type="button" className="screen-open" aria-label="全屏放映" title="全屏放映" aria-haspopup="dialog" onClick={()=>setScreening(selectedTemplate)}>
                <svg width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.75" fill="none" aria-hidden="true">
                  <path d="M7 2H2v5m11-5h5v5M7 18H2v-5m16 0v5h-5"/>
                </svg><span><span>全屏</span>放映</span>
              </button>}
              {selectedTemplate.kind === "image" && <button className="compare-prints" type="button" aria-haspopup="dialog" onClick={() => setComparison(selectedTemplate)}>并排对照</button>}
              {templateCollection.items.length > 1 && <div>
                <button type="button" aria-label="上一张头像" onClick={() => shiftPrint(-1)}>←</button>
                <button type="button" aria-label="下一张头像" onClick={() => shiftPrint(1)}>→</button>
              </div>}
            </figcaption>
          </figure>
          <aside className="template-browser">
            <header><div><span>{templateCollection.version}</span><h3>{templateCollection.title}</h3></div><small>{templateCollection.note}</small></header>
            <p>{templateCollection.description}</p>
            {templateCollection.id === "v2" ? <div className="template-thumb-groups">
              <section className="template-thumbnail-group">
                <div className="template-group-label"><span>静态头像</span><i /><small>STATIC · {staticTemplates.length}</small></div>
                <div className="template-thumbnails">{staticTemplates.map((item) => <TemplateThumbnail key={item.id} item={item} active={selectedTemplate.id === item.id} onSelect={previewThumbnail} />)}</div>
              </section>
              <section className="template-thumbnail-group">
                <div className="template-group-label"><span>动态头像</span><i /><small>MOTION · {motionTemplates.length}</small></div>
                <div className="template-thumbnails">{motionTemplates.map((item) => <TemplateThumbnail key={item.id} item={item} active={selectedTemplate.id === item.id} onSelect={previewThumbnail} />)}</div>
              </section>
            </div> : <div className="template-thumbnails">{templateCollection.items.map((item) => <TemplateThumbnail key={item.id} item={item} active={selectedTemplate.id === item.id} onSelect={previewThumbnail} />)}</div>}
          </aside>
        </div>
        {screening && <Screening initial={screening} still={still} stage={galleryStage} onDisplay={followScreening} onClose={()=>setScreening(null)} />}
        {comparison && <PrintComparison initial={comparison} onClose={() => setComparison(null)} />}
        <p className="template-archive-note">V1 / V1.5 / V1.75 已停止使用，暂不纳入当前模板展示。</p>
      </section>

      <section className="join section" id="join">
        <Chapter id="join" />
        <div className="join-spread">
          <div className="join-lead" data-reveal><Crest />
            <h2>五步加入 YYW</h2>
            <p>先核对成绩，再到 QQ 审核群提交。通过审核后，管理员会邀请你进入正式群。</p>
            <aside><strong>还没达到条件？</strong><p>你可以留在审核群等待、候补，或继续提升。</p><a href="#faq-not-qualified">查看候补说明 →</a></aside>
          </div>
          <JoinGuide still={still} />
        </div>
      </section>

      <section className="faq section" id="faq">
        <Chapter id="faq" />
        <div className="faq-layout">
          <div className="faq-intro" data-reveal>
            <h2>常见问题</h2>
            <div><p>这里整理了关于加入、审核与精英权益的常见问题。具体审核提交方式仍以审核群内说明为准。</p><a href="#contact">还有疑问？联系 YYW <span>↗</span></a></div>
            <FaqIndex />
          </div>
          <FaqAnswers />
        </div>
      </section>

      <section className="contact section" id="contact">
        <Sky />
        <Chapter id="contact" />
        <div className="contact-spread">
          <div className="contact-heading" data-reveal>
            <h2>联系 YYW</h2>
            <p>申请入队，请先搜索 QQ 审核群。审核通过后，管理员会邀请你进入正式群。</p>
            <a href="#join">查看入队流程 ↑</a>
          </div>
          <div className="contact-grid">
          <ContactCard id="review-group" caption="REVIEW GROUP · 占位信息" name={contacts.groupName}
            numberLabel="审核群号" value={contacts.groupNumber} />
          <ContactCard id="captain-contact" caption="CAPTAIN · 占位信息" name={contacts.captainName}
            numberLabel="队长 QQ" value={contacts.captainQQ} />
          </div>
        </div>
        <nav className="social-links" data-reveal aria-label="战队公开账号">
          {socialMedia.map(social => <a key={social.id} href={social.url} target="_blank" rel="noreferrer">
            <strong>{social.platform}</strong><span>{social.title}</span><small>{social.description}</small><b aria-hidden="true">↗</b>
          </a>)}
        </nav>
      </section>

      <footer><div><Wordmark /><p>Youthful Yonder Wonders</p></div><p>© 2026 YYW TEAM</p><a href="#top">回到顶部 ↑</a></footer>
    </main>
  );
}
