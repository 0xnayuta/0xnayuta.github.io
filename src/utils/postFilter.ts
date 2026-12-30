import type { CollectionEntry } from "astro:content";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import config from "@/config";
import { resolveTimezone } from "./resolveTimezone";

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * 判断文章是否允许被列出或渲染。
 *
 * - 草稿始终排除
 * - 生产构建中，若 `pubDatetime` 的日历日期晚于构建日期则排除，
 *   两者均按站点（或文章自身）时区计算
 * - 开发环境始终显示非草稿文章，方便写作
 *
 * 发布日期按天粒度设计：文章在 `pubDatetime` 对应的日期开始显示，
 * 而不是在某个具体时刻显示。`Datetime.astro` 使用同一时区，
 * 因此除非设置更晚的 `modDatetime`，署名日期会显示该天。
 */
export function postFilter({ data }: CollectionEntry<"posts">) {
  if (data.draft) return false;
  if (import.meta.env.DEV) return true;

  const tz = resolveTimezone(data.timezone ?? config.site.timezone);
  const publishDay = dayjs(data.pubDatetime).tz(tz).startOf("day");
  const buildDay = dayjs().tz(tz).startOf("day");

  return !publishDay.isAfter(buildDay);
}
