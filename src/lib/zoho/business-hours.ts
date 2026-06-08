import type { BusinessCalendar, Weekday } from "./types";

interface OverageInput {
  dueAt: string;
  completedAt: string | null | undefined;
  calendar: BusinessCalendar;
}

const WEEKDAYS: Weekday[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export function overageMinutes(input: OverageInput): number {
  if (!input.completedAt) {
    return 0;
  }

  return businessMinutesBetween(input.dueAt, input.completedAt, input.calendar);
}

export function businessMinutesBetween(startIso: string, endIso: string, calendar: BusinessCalendar): number {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    throw new Error("Invalid date supplied for business-hours calculation");
  }

  if (end <= start) {
    return 0;
  }

  if (calendar.type === "24x7") {
    return Math.ceil((end - start) / 60000);
  }

  let cursor = start;
  let minutes = 0;

  while (cursor < end) {
    if (isBusinessMinute(new Date(cursor), calendar)) {
      minutes += 1;
    }

    cursor += 60000;
  }

  return minutes;
}

function isBusinessMinute(date: Date, calendar: BusinessCalendar): boolean {
  const parts = localParts(date, calendar.timezone);

  if (calendar.holidays.includes(parts.date)) {
    return false;
  }

  const ranges = calendar.weeklyHours[parts.weekday] ?? [];
  const minuteOfDay = parts.hour * 60 + parts.minute;

  return ranges.some((range) => minuteOfDay >= parseClock(range.start) && minuteOfDay < parseClock(range.end));
}

function localParts(date: Date, timezone: string): { date: string; weekday: Weekday; hour: number; minute: number } {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "long",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const parts = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
  const hour = Number(parts.hour === "24" ? "0" : parts.hour);

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    weekday: parts.weekday.toLowerCase() as Weekday,
    hour,
    minute: Number(parts.minute)
  };
}

function parseClock(value: string): number {
  const [hour, minute] = value.split(":").map(Number);

  if (!Number.isInteger(hour) || !Number.isInteger(minute)) {
    throw new Error(`Invalid business-hours clock value: ${value}`);
  }

  return hour * 60 + minute;
}
