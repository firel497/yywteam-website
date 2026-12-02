import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { renderAuditOverview } from "./scripts/AuditOverview";
import { resolve } from "node:path";

const origin = new URL(process.env.SITE_ORIGIN ?? "https://yywteam-website.vercel.app").origin;
const preview = process.env.VERCEL_ENV === "preview";
const pages = ["/", "/audits/"];

export default defineConfig({
  plugins: [
    react(),
    {
      name: "yyw-audit-overview",
      transformIndexHtml(html, context) {
        const directory = context.path.startsWith("/audits/");
        const address = origin + (directory ? "/audits/" : "/");
        const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? "YYW 音游战队";
        const description = html.match(/name="description"\s+content="([^"]+)"/)?.[1] ?? title;
        const properties = {
          "og:type": "website", "og:locale": "zh_CN", "og:site_name": "YYW 音游战队",
          "og:title": title, "og:description": description, "og:url": address,
          "og:image": origin + "/brand/yyw-share.jpg", "og:image:type": "image/jpeg",
          "og:image:width": "1200", "og:image:height": "630",
          "og:image:alt": "YYW 音游战队 · Youthful Yonder Wonders",
        };
        return {
          html: html.replace(directory ? "<!-- yyw-audit-directory -->" : "<!-- yyw-audit-overview -->",
            () => renderAuditOverview(directory)),
          tags: [
            { tag: "link", attrs: { rel: "canonical", href: address } },
            { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
            ...Object.entries(properties).map(([property, content]) => ({ tag: "meta", attrs: { property, content } })),
            ...(preview ? [{ tag: "meta", attrs: { name: "robots", content: "noindex" } }] : []),
          ],
        };
      },
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "robots.txt", source:
          preview ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` });
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source:
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          pages.map(path => `  <url><loc>${origin}${path}</loc></url>`).join("\n") + "\n</urlset>\n" });
      },
    },
  ],
  build: {
    rolldownOptions: { input: { home: resolve("index.html"), audits: resolve("audits/index.html") } },
  },
  server: {
    host: "0.0.0.0",
    port: 4173,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
});
