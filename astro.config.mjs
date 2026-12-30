// @ts-check
import { rehypeHeadingIds, unified } from "@astrojs/markdown-remark";
import { defineConfig, envField, fontProviders } from "astro/config";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import rehypeCallouts from "rehype-callouts";
import {
  inlineTocDeprecation,
  rehypeInlineToc,
} from "./src/utils/rehypeInlineToc.js";
import { rehypeTableWrapper } from "./src/utils/rehypeTableWrapper.js";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import config from "./src/config";

// https://astro.build/config
export default defineConfig({
  site: config.site.url,
  i18n: {
    defaultLocale: config.site.lang,
    locales: [config.site.lang],
  },
  integrations: [
    sitemap({
      filter: (page) =>
        config.features.showArchives || !/\/archives\/?$/.test(page),
    }),
    inlineTocDeprecation(),
  ],
  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeHeadingIds,
        rehypeInlineToc,
        [
          rehypeCallouts,
          {
            callouts: {
              note: { title: "注意" },
              abstract: { title: "摘要" },
              info: { title: "信息" },
              todo: { title: "待办" },
              tip: { title: "提示" },
              success: { title: "成功" },
              question: { title: "问题" },
              warning: { title: "警告" },
              failure: { title: "失败" },
              danger: { title: "危险" },
              bug: { title: "缺陷" },
              example: { title: "示例" },
              quote: { title: "引用" },
            },
            aliases: {
              abstract: ["summary", "tldr"],
              tip: ["hint", "important"],
              success: ["check", "done"],
              question: ["help", "faq"],
              warning: ["attention", "caution"],
              failure: ["missing", "fail"],
              danger: ["error"],
              quote: ["cite"],
            },
          },
        ],
        rehypeTableWrapper,
      ],
    }),
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      themes: { light: "min-light", dark: "night-owl" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
  vite: {
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
  image: {
    responsiveStyles: true,
    layout: "constrained",
  },
  fonts: [
    {
      name: "font-sans-zh",
      cssVariable: "--font-sans-zh",
      provider: fontProviders.local(),
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/sans-zh.ttf"],
          },
        ],
      },
    },
    {
      name: "font-sans-en",
      cssVariable: "--font-sans-en",
      provider: fontProviders.local(),
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/sans-zh.ttf"],
          },
        ],
      },
    },
    {
      name: "font-mono",
      cssVariable: "--font-mono",
      provider: fontProviders.local(),
      fallbacks: ["monospace"],
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/mono.ttf"],
          },
        ],
      },
    },
    {
      name: "font-og",
      cssVariable: "--font-og",
      provider: fontProviders.local(),
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/sans-zh.ttf"],
          },
        ],
      },
    },
  ],
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
});
