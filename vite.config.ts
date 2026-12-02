import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { renderAuditOverview } from "./scripts/AuditOverview";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "yyw-audit-overview",
      transformIndexHtml(html) {
        return html.replace("<!-- yyw-audit-overview -->", () => renderAuditOverview());
      },
    },
  ],
  server: {
    host: "0.0.0.0",
    port: 4173,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
});
