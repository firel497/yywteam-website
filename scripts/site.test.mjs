import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import test from "node:test";
import { auditRules } from "../src/data/audits.ts";
import { getContactInfo } from "../src/data/site.ts";
import { getTemplateCollections } from "../src/data/elite.ts";

const home = readFileSync("dist/index.html", "utf8");
const directory = readFileSync("dist/audits/index.html", "utf8");
const origin = new URL(process.env.SITE_ORIGIN ?? "https://yywteam-website.vercel.app").origin;

test("每项审核有唯一的永久链接，首页无脚本版和独立页均可阅读", () => {
  assert.equal(new Set(auditRules.map(rule => rule.id)).size, auditRules.length);
  const fallback = home.match(/<noscript>([\s\S]+?)<\/noscript>/)?.[1] ?? "";
  for (const html of [directory, fallback]) {
    assert.equal((html.match(/<details\b/g) ?? []).length, auditRules.length);
    for (const {id} of auditRules) assert.ok(html.includes(`id="${id}"`), id);
    assert.ok(html.includes(getContactInfo().groupNumber));
  }
});

test("两个可索引地址均有分享封面和站点地图条目", () => {
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  for (const [route, html] of [["/", home], ["/audits/", directory]]) {
    assert.ok(html.includes(`rel="canonical" href="${origin}${route}"`));
    assert.ok(html.includes(`property="og:image" content="${origin}/brand/yyw-share.jpg"`));
    assert.ok(sitemap.includes(`<loc>${origin}${route}</loc>`));
  }
  const robots = readFileSync("dist/robots.txt", "utf8");
  assert.ok(robots.includes(process.env.VERCEL_ENV === "preview" ? "Disallow: /" : `Sitemap: ${origin}/sitemap.xml`));
  assert.ok(existsSync("dist/brand/yyw-share.jpg"));
});

test("头像源文件在部署目录中可用", () => {
  for (const collection of getTemplateCollections()) {
    for (const item of collection.items) assert.ok(existsSync("dist" + item.src), item.src);
  }
});
