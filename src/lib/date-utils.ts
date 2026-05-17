import { format, differenceInCalendarDays, startOfDay, startOfWeek as fnsStartOfWeek } from "date-fns";
import { zhCN } from "date-fns/locale";

export function formatDateHeader(date: Date): string {
  return format(date, "M月d日 EEEE", { locale: zhCN });
}

export function formatTime(millis: number): string {
  return format(new Date(millis), "HH:mm");
}

export function formatDateShort(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function getWeekString(date: Date, termStartDate: number | null): string {
  if (!termStartDate) return "";

  const termStart = new Date(termStartDate);
  const baseMonday = fnsStartOfWeek(termStart, { weekStartsOn: 1 });

  if (date < termStart) return "开学前";

  const diffDays = differenceInCalendarDays(date, baseMonday);
  const weekNum = Math.floor(diffDays / 7) + 1;
  return `第 ${weekNum} 周`;
}

export function getStartOfDay(date: Date): number {
  return startOfDay(date).getTime();
}

export function getDayStartMillis(millis: number): number {
  return millis - (millis % 86400000);
}

export function colorIntToHex(color: number): string {
  return `#${color.toString(16).padStart(8, "0").slice(2)}`;
}
