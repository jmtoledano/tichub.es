// @ts-check
import { defineConfig } from "astro/config"
import tailwindcss from "@tailwindcss/vite"
import sitemap from "@astrojs/sitemap"

// https://astro.build/config
export default defineConfig({
  site: "https://example.com",
  // Astro 7 pasa a "jsx" por defecto, que elimina los espacios entre texto y
  // etiquetas en línea separadas por saltos de línea (p. ej. "de <strong>…").
  compressHTML: true,
  integrations: [sitemap()],
  server: {
    host: true,
  },
  vite: {
    plugins: [tailwindcss()],
  },
})
