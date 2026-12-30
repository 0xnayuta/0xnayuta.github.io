export type TocItem = {
  depth: number;
  slug: string;
  text: string;
  children: TocItem[];
};

type Heading = { depth: number; slug: string; text: string };

/**
 * 将扁平标题列表嵌套为目录树（h2 位于顶层）。跳级（h2 → h4）会挂到最近的
 * 更浅层标题下；文章从 h3 开始时将其放在顶层，因此任何标题顺序都不会破坏构建。
 */
export function buildTocTree(headings: Heading[], maxDepth = 3): TocItem[] {
  const root: TocItem[] = [];
  const stack: TocItem[] = [];

  for (const { depth, slug, text } of headings) {
    if (depth < 2 || depth > maxDepth) continue;
    const item: TocItem = { depth, slug, text, children: [] };
    while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop();
    (stack[stack.length - 1]?.children ?? root).push(item);
    stack.push(item);
  }

  return root;
}

/** 深度范围内至少有 2 个标题时才显示目录。 */
export function hasToc(headings: Heading[], maxDepth = 3) {
  return (
    headings.filter((h) => h.depth >= 2 && h.depth <= maxDepth).length >= 2
  );
}
