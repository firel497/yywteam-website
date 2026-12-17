const chapters = [
  { id: "about", name: "关于 YYW", title: "ABOUT YYW" },
  { id: "audits", name: "审核中心", title: "AUDIT CENTER" },
  { id: "elite", name: "精英计划", title: "ELITE PROGRAM" },
  { id: "templates", name: "头像图册", title: "AVATAR ARCHIVE" },
  { id: "join", name: "加入我们", title: "HOW TO JOIN" },
  { id: "faq", name: "常见问题", title: "FREQUENTLY ASKED" },
  { id: "contact", name: "联系战队", title: "CONTACT" },
] as const;

export const nav = chapters.slice(0, -1).map(({name, id}) => [name, "#" + id]);

export function Chapter({ id }: {id: typeof chapters[number]["id"]}) {
  const index = chapters.findIndex(section => section.id === id);
  const next = index < chapters.length - 1 ? chapters[index + 1] : {id: "top", name: "回到顶部"};
  const dark = id === "elite" || id === "contact";
  return <div className={"section-label" + (dark ? " light" : "")}>
    <span>0{index+1}</span>{chapters[index].title}
    <div className="bar-line" aria-hidden="true">
      {chapters.map((section,i) => <i key={section.id} className={i <= index ? "played" : ""}/>)}
    </div>
    <a href={"#" + next.id} aria-label={next.name}>
      <b>{next.name}</b>
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d={next.id === "top" ? "M3 7l5-5 5 5M8 2v12" : "M3 9l5 5 5-5M8 14V2"} />
      </svg>
    </a>
  </div>;
}
