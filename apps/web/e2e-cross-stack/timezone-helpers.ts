export function timezoneWithLocalHour(targetHour: number): string {
  const utcHour = new Date().getUTCHours();
  let offset = targetHour - utcHour;
  while (offset > 14) offset -= 24;
  while (offset < -12) offset += 24;
  if (offset === 0) return 'UTC';
  return offset > 0 ? `Etc/GMT-${offset}` : `Etc/GMT+${Math.abs(offset)}`;
}

export function activeWindowTimezone(): string {
  return timezoneWithLocalHour(12);
}

export function earlyRestTimezone(): string {
  return timezoneWithLocalHour(22);
}
