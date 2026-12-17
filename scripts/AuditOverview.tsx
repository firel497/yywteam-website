import { renderToStaticMarkup } from "react-dom/server";
import { auditUpdatedAt, getAuditRules, type AuditGroup } from "../src/data/audits";
import { getContactInfo } from "../src/data/site";
import { games } from "../src/game-index";
import { Crest, Wordmark } from "../src/OrbitSky";

const sections: { group: AuditGroup; title: string }[] = [
  { group: "entry", title: "入队考核" },
  { group: "elite-general", title: "精英考核 · 综合考核" },
  { group: "elite-special", title: "精英考核 · 单项考核" },
];

export function renderAuditOverview(standalone = false) {
  const contact = getContactInfo();
  return renderToStaticMarkup(
    <main className="audit-overview">
      <header className="directory-masthead">
        {standalone && <>
          <a className="back-home" href="/" aria-label="返回 YYW 官网"><Wordmark />返回官网</a>
            <button type="button" className="palette-switch" aria-label="切换配色" hidden />
          <Crest />
        </>}
        <h1>{standalone ? "审核条件速查" : "YYW 音游战队"}</h1>
        {!standalone && <p>Youthful Yonder Wonders · 综合型音游战队与玩家社群</p>}
        <p>核对成绩后，在 QQ 搜索审核群，按群内说明提交材料。</p>
        <p>{games.length} 款游戏　／　规则更新 {auditUpdatedAt}</p>
      </header>
      {standalone && <form role="search" id="rule-search" hidden>
        <label htmlFor="game-search">按游戏名查考核</label>
        <div className="search-row">
          <input id="game-search" type="search" autoComplete="off" placeholder="例如 Phigros、舞立方" />
          <button type="reset">清除</button>
        </div>
        <div className="directory-tools">
          <output id="result-count" aria-live="polite" />
          <button type="button" id="directory-picker" aria-expanded="false" aria-controls="directory-choices">按列表选游戏</button>
        </div>
        <div id="directory-choices" role="group" aria-label="选择游戏" hidden />
      </form>}
      <nav aria-label="考核目录">
        {sections.map(({ group, title }) => <a key={group} href={"#rules-" + group}>{title}</a>)}
        <a href="#review-group">查看审核群号</a>
      </nav>
      {sections.map(({ group, title }) => (
        <section id={"rules-" + group} key={group} data-rule-section="">
          <h2>{title}</h2>
          {getAuditRules(group).map((rule) => (
            <details key={rule.id} id={rule.id} data-game={rule.game} open={standalone}>
              <summary>{rule.game}</summary>
              <p>{rule.instruction ?? (rule.matchMode === "any" ? "满足任一条件" : "通过条件")}</p>
              {rule.conditions.length > 0 && <ul>{rule.conditions.map(text => <li key={text}>{text}</li>)}</ul>}
              {rule.conditionColumns?.map(column => (
                <div key={column.title}>
                  <h3>{column.title}</h3>
                  <ul>{column.conditions.map(text => <li key={text}>{text}</li>)}</ul>
                </div>
              ))}
              {rule.note && <p>注：{rule.note}</p>}
              <a href="#review-group">查看审核群号</a>
              {standalone && <a className="rule-permalink" href={"#" + rule.id}
                aria-label={rule.game + " · " + title + "的固定链接"}>此项链接</a>}
            </details>
          ))}
        </section>
      ))}
      <section id="review-group">
        {standalone && <a className="return-to-desk" href="/#audits">返回首页审核中心 →</a>}
        <h2>联系方式</h2>
        {[
          { name: contact.groupName, label: "审核群号", number: contact.groupNumber },
          { name: contact.captainName, label: "队长 QQ", number: contact.captainQQ },
        ].map(({ name, label, number }) => (
          <div className="directory-contact" key={label}>
            <p>{name}（占位信息）</p>
            {standalone ? <>
              <label>{label} <input type="text" value={number} size={number.length} readOnly /></label>
              <button type="button" data-copy-number="" hidden>复制{label}</button>
              <output role="status" />
            </> : <p>{label} · {number}</p>}
          </div>
        ))}
      </section>
    </main>
  );
}
