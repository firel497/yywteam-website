import { useState } from "react";
import { Crest } from "./OrbitSky";
import { games, preparationUrl } from "./game-index";
import { auditUpdatedAt } from "./data/audits";
import { ticketEditions, ticketInstruction } from "./ticket-content";
import { openRuleTicket } from "./rule-ticket";

function Requirement({ text }: { text: string }) {
  const threshold = /^(.+?)\s*([≥≤])\s*(.+)$/u.exec(text.trim());
  if (!threshold) return <li>{text.trim()}</li>;
  return <li className="threshold"><span>{threshold[1].trim()}</span>{" "}<strong>{threshold[2]} {threshold[3]}</strong></li>;
}

export function AuditDesk() {
  const [game, setGame] = useState(games[0]);
  const [category, setCategory] = useState(game.rules[0].category);
  const rule = game.rules.find(item => item.category === category) ?? game.rules[0];

  function chooseGame(key: string) {
    const next = games.find(item => item.key === key);
    if (!next) return;
    setGame(next);
    setCategory(next.rules.find(item => item.category === rule.category)?.category ?? next.rules[0].category);
  }

  return <section className="audits section" id="audits" aria-labelledby="audit-title">
    <div className="section-label light"><span>02</span> AUDIT CENTER</div>
    <header className="desk-heading" data-reveal>
      <h2 id="audit-title">审核中心</h2>
      <p>选择你玩的游戏，查看入队或精英考核条件。</p>
    </header>
    <div className="audit-desk">
      <div className="desk-index">
        <div className="index-heading"><h3>游戏索引</h3><span>{games.length} 款</span></div>
        <div className="index-choices" role="group" aria-label="选择游戏">
          {games.map(item => <button type="button" key={item.key} aria-pressed={game.key === item.key}
            onClick={() => chooseGame(item.key)}>{item.name}<span aria-hidden="true">↗</span></button>)}
        </div>
        <label className="desk-picker">选择游戏
          <select value={game.key} onChange={event => chooseGame(event.target.value)}>
            {games.map(item => <option key={item.key} value={item.key}>{item.name}</option>)}
          </select>
        </label>
        <a className="all-rules" href="/audits/">浏览全部考核 <span aria-hidden="true">↗</span></a>
      </div>
      <article className="rule-folio" data-category={rule.category} aria-labelledby="folio-game">
        <div className="folio-crest" key={rule.id + "-crest"}><Crest /></div>
        <div className="folio-head">
          <h3 id="folio-game" aria-live="polite">{game.name}</h3>
          <span>规则更新 <time dateTime={auditUpdatedAt.replaceAll(".", "-")}>{auditUpdatedAt}</time></span>
        </div>
        <div className="folio-categories" role="group" aria-label={game.name + " 考核类别"}>
          {game.rules.map(item => <button type="button" key={item.id} aria-pressed={item.id === rule.id}
            onClick={() => setCategory(item.category)}>{ticketEditions[item.category].title}</button>)}
        </div>
        <div className="folio-body" key={rule.id}>
          <h4>{ticketInstruction(rule)}</h4>
          {rule.conditions.length > 0 && <ul>{rule.conditions.map(text => <Requirement key={text} text={text} />)}</ul>}
          {rule.conditionColumns && <div className="folio-columns">{rule.conditionColumns.map(column => <div key={column.title}>
            <h5>{column.title}</h5><ul>{column.conditions.map(text => <li key={text}>{text.trim()}</li>)}</ul>
          </div>)}</div>}
          {rule.note && <p className="folio-note">注：{rule.note}</p>}
        </div>
        <div className="folio-actions">
          <a className="prepare-action" href={preparationUrl(rule,game)}>入群准备单 <span aria-hidden="true">↗</span></a>
          <button type="button" aria-haspopup="dialog" onClick={event => openRuleTicket(rule,event.currentTarget)}>生成条件票</button>
          {game.rules.length > 1 && <a href={"/audits/?game=" + encodeURIComponent(game.key) + "#game-compare"}>对照各项考核</a>}
          <a href={"/audits/?game=" + encodeURIComponent(game.key) + "#" + rule.id}>此项链接</a>
        </div>
      </article>
    </div>
    <p className="desk-footnote">暂未达标也可以进审核群等待。<a href="#faq-not-qualified">查看候补说明 →</a></p>
  </section>;
}
