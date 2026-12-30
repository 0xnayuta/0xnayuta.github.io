import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTocTree } from "./buildTocTree";

const TOC_HEADING = /^(table[ -]of[ -])?contents?$|^toc$/i;
const HEADING_TAG = /^h([1-6])$/;

const textOf = (node) =>
  node.type === "text"
    ? node.value
    : (node.children ?? []).map(textOf).join("");

const list = (items) => ({
  type: "element",
  tagName: "ul",
  properties: {},
  children: items.map((item) => ({
    type: "element",
    tagName: "li",
    properties: {},
    children: [
      {
        type: "element",
        tagName: "a",
        properties: { href: `#${item.slug}` },
        children: [{ type: "text", value: item.text }],
      },
      ...(item.children.length ? [list(item.children)] : []),
    ],
  })),
});

/**
 * 已弃用：文章现在使用布局目录（`features.toc`）；作者手写的目录标题支持
 * 将在 v8 移除。
 *
 * 替代 remark-toc + remark-collapse 的 rehype 插件。作者写的标题
 * （"## Table of contents"，匹配规则同 remark-toc）会变成折叠的
 * `details.toc-inline`，列出其后的标题。原标题会被移除，因此不会出现在
 * 页面大纲或 `headings` 中。
 *
 * 依赖标题 id：需放在 Astro 的 `rehypeHeadingIds` 之后。unified 只会运行
 * 一次插件，Astro 也在此时收集 `headings`，因此这里将被移除的标题从列表中剔除。
 */
export const rehypeInlineToc =
  ({ maxDepth = 6 } = {}) =>
  (tree, file) => {
    let target;
    const headings = [];

    const walk = (parent) => {
      parent.children?.forEach((node, index) => {
        const level =
          node.type === "element" && HEADING_TAG.exec(node.tagName)?.[1];
        if (!level) return walk(node);

        const text = textOf(node).trim();
        if (!target && TOC_HEADING.test(text)) {
          target = { parent, index, text, id: node.properties?.id };
        } else if (target && node.properties?.id) {
          headings.push({
            depth: Number(level),
            slug: node.properties.id,
            text,
          });
        }
      });
    };
    walk(tree);

    if (!target) return;
    const items = buildTocTree(headings, maxDepth);

    const collected = file.data.astro?.headings;
    if (collected) {
      file.data.astro.headings = collected.filter((h) => h.slug !== target.id);
    }

    target.parent.children.splice(target.index, 1, {
      type: "element",
      tagName: "details",
      properties: { className: ["toc-inline"], dataPagefindIgnore: true },
      children: [
        {
          type: "element",
          tagName: "summary",
          properties: {},
          children: [{ type: "text", value: target.text }],
        },
        {
          type: "element",
          tagName: "nav",
          properties: { ariaLabel: target.text, dataTocNav: true },
          children: items.length ? [list(items)] : [],
        },
      ],
    });
  };

const POSTS_DIR = "src/content/posts/";
const ATX_HEADING = /^ {0,3}#{1,6}\s+(.*?)(?:\s+#+)?\s*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

const usesTocHeading = (source) => {
  let fence = "";
  for (const line of source.split("\n")) {
    const [, marks, rest] = FENCE.exec(line) ?? [];
    if (fence) {
      const closes =
        marks?.[0] === fence[0] && marks.length >= fence.length && !rest.trim();
      if (closes) fence = "";
    } else if (marks) {
      fence = marks;
    } else if (TOC_HEADING.test(ATX_HEADING.exec(line)?.[1] ?? "")) {
      return true;
    }
  }
  return false;
};

/**
 * 每次 `astro dev` 或 `astro build` 对仍含作者手写目录标题的文章警告一次。
 * 直接读取文章文件，因此统计不受哪些文章实际渲染影响。
 */
export const inlineTocDeprecation = () => ({
  name: "astro-paper:inline-toc",
  hooks: {
    "astro:config:setup": ({ config, command, isRestart, logger }) => {
      if (isRestart || (command !== "dev" && command !== "build")) return;
      const dir = fileURLToPath(new URL(POSTS_DIR, config.root));
      let files;
      try {
        files = readdirSync(dir, { recursive: true });
      } catch {
        return;
      }
      const posts = files.filter(
        (file) =>
          /\.mdx?$/.test(file) &&
          !basename(file).startsWith("_") &&
          usesTocHeading(readFileSync(join(dir, file), "utf8")),
      );
      if (!posts.length) return;
      logger.warn(
        `${posts.length} post(s) still have a "## Table of contents" heading (e.g. ${POSTS_DIR}${posts[0]}). ` +
          "It's deprecated and stops working in v8: posts now get a table of contents from the layout (features.toc), so remove the heading.",
      );
    },
  },
});
