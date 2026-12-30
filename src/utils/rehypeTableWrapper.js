/**
 * 将每个表格包裹在可聚焦、可横向滚动的 `div.table-wrapper` 中，
 * 使宽表格在移动端只在文章内部滚动，而不是撑宽页面。
 * `tabindex="0"` 允许键盘用户聚焦后滚动表格。
 *
 * `<ResponsiveTable>`（MDX）内的表格会被跳过：它有独立的包裹容器。
 */
export const rehypeTableWrapper = () => (tree) => {
  const wrap = (node) => {
    if (!node.children) return;
    if (node.type === "mdxJsxFlowElement" && node.name === "ResponsiveTable")
      return;

    node.children = node.children.map((child) => {
      if (child.type === "element" && child.tagName === "table") {
        return {
          type: "element",
          tagName: "div",
          properties: { className: ["table-wrapper"], tabIndex: 0 },
          children: [child],
        };
      }
      wrap(child);
      return child;
    });
  };

  wrap(tree);
};
