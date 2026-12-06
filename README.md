# YYW Team Website

YYW（Youthful Yonder Wonders）音游战队官方网站源码。项目完整保留品牌首屏、战队介绍、三类审核中心、审核背景主题动画、加入流程和联系方式区域。

## 技术栈

- React 19
- Vite 8
- TypeScript 5
- Tailwind CSS 4

## 本地运行

需要 Node.js 22.13 或更高版本。

```bash
npm install
npm run dev
```

打开终端显示的本地地址即可查看。

## 生产构建

```bash
npm run build
npm run preview
```

构建产物会生成在 `dist/`，该目录不应提交到 Git。

## 内容修改

独立审核页位于 `/audits/`，可以按游戏名筛选，或转发带规则 ID 的链接，例如 `/audits/#entry-phigros`。首页、速查页和无脚本版均从同一份审核数据生成。更新数字时保留既有 ID，旧链接就能继续使用。

构建后执行 `npm test` 检查规则链接、模板文件、分享封面和站点地图。GitHub Actions 会在推送和 PR 时执行构建与检查。

分享地址和站点地图默认使用仓库登记的 Vercel 官网地址。更换正式域名时设置构建环境变量 `SITE_ORIGIN` 并重新部署。分享封面位于 `public/brand/yyw-share.jpg`。头像卡按 ID 使用 `src/media/<id>-thumb.webp` 缩略图，静态头像可另设 `<id>-view.webp` 作为大图。

- 审核规则：`src/data/audits.ts`
- 网站统计与联系方式：`src/data/site.ts`
- 审核背景：`src/components/AuditBackground.tsx`
- 页面结构：`src/App.tsx`
- 全局样式与动画：`src/index.css`
- 图片素材：`public/brand/`

审核数据中的“待确认”条目和联系方式占位值沿用当前网站版本，上线前请按实际情况更新。
