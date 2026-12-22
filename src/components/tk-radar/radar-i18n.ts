/** Shared helpers for TK radar i18n object reads. */

export function asStringList(value: unknown, fallback: string[]): string[] {
  return Array.isArray(value) ? (value as string[]) : fallback;
}

export type RadarAngle = { title: string; desc: string };

export function asAngles(value: unknown, fallback: RadarAngle[]): RadarAngle[] {
  return Array.isArray(value) ? (value as RadarAngle[]) : fallback;
}

export function splitReason(reason: string): [string, string] {
  const idx = reason.includes("：") ? reason.indexOf("：") : reason.indexOf(":");
  return idx >= 0 ? [reason.slice(0, idx), reason.slice(idx + 1)] : [reason, ""];
}
