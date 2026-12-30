const warned = new Set<string>();
const valid = new Map<string, boolean>();

/**
 * 当 `zone` 是当前运行环境可识别的 IANA 时区时原样返回，否则回退到 UTC，
 * 并对每个非法值只警告一次。
 *
 * `dayjs().tz()` 遇到未知名称会抛出 `RangeError`，导致最先格式化日期的组件
 * 中断整个构建。`site.timezone` 的拼写错误应降级为 UTC，而不应让站点无法构建。
 */
export function resolveTimezone(zone: string | undefined): string {
  if (!zone) return "UTC";

  let ok = valid.get(zone);
  if (ok === undefined) {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: zone });
      ok = true;
    } catch {
      ok = false;
    }
    valid.set(zone, ok);
  }
  if (ok) return zone;

  if (!warned.has(zone)) {
    warned.add(zone);
    // eslint-disable-next-line no-console
    console.warn(
      `[astro-paper] Unknown timezone "${zone}". Falling back to UTC. ` +
        `Use an IANA name such as "Asia/Bangkok" or "America/New_York".`,
    );
  }
  return "UTC";
}
