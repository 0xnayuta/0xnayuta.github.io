// 跨平台复制 Pagefind 索引：避免 build 脚本中的 `cp -r` 在 Windows 上失败。
// 保留 public/pagefind 让 astro dev 与后续构建可以直接提供索引。
import { cpSync } from "node:fs";

cpSync("dist/pagefind", "public/pagefind", { recursive: true, force: true });
