import { renderToStaticMarkup } from "react-dom/server";
import { auditUpdatedAt, getAuditRules, type AuditGroup } from "../src/data/audits";
import { getContactInfo } from "../src/data/site";

const sections: { group: AuditGroup; title: string }[] = [
  { group: "entry", title: "入队考核" },
  { group: "elite-general", title: "精英考核 · 综合考核" },
  { group: "elite-special", title: "精英考核 · 单项考核" },
];

export function renderAuditOverview() {
  const contact = getContactInfo();
  return renderToStaticMarkup(
    <main className="audit-overview">
      <h1>YYW 音游战队</h1>
      <p>Youthful Yonder Wonders · 综合型音游战队与玩家社群</p>
      <p>查看所玩游戏的条件，在 QQ 搜索审核群并按群内说明提交成绩。通过后，管理员会邀请你加入正式群。</p>
      <p>规则最后更新于 {auditUpdatedAt}。</p>
      <nav aria-label="考核目录">
        {sections.map(({ group, title }) => <a key={group} href={"#rules-" + group}>{title}</a>)}
        <a href="#review-group">查看审核群号</a>
      </nav>
      {sections.map(({ group, title }) => (
        <section id={"rules-" + group} key={group}>
          <h2>{title}</h2>
          {getAuditRules(group).map((rule) => (
            <details key={rule.id}>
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
            </details>
          ))}
        </section>
      ))}
      <section id="review-group">
        <h2>联系方式</h2>
        <p>{contact.groupName}（占位信息） · QQ 群号 {contact.groupNumber}</p>
        <p>{contact.captainName}（占位信息） · QQ {contact.captainQQ}</p>
      </section>
    </main>
  );
}
