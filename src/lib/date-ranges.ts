export type DateRangeKey = "7d" | "30d" | "90d" | "1y";

export interface DateRangeBounds {
  startDate: Date;
  endDate: Date;
  label: string;
}

export function getTodayRange(): { startDate: Date; endDate: Date } {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return { startDate, endDate: now };
}

export function getYesterdayRange(): { startDate: Date; endDate: Date } {
  const now = new Date();
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 1);
  return { startDate, endDate };
}

export function getThisWeekRange(): { startDate: Date; endDate: Date } {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday, 1 = Monday ...
  const diffToMonday = day === 0 ? 6 : day - 1;
  const startDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - diffToMonday
  );
  return { startDate, endDate: now };
}

export function getLastWeekRange(): { startDate: Date; endDate: Date } {
  const { startDate: thisMonday } = getThisWeekRange();
  const startDate = new Date(thisMonday);
  startDate.setDate(startDate.getDate() - 7);
  return { startDate, endDate: thisMonday };
}

export function getDateRangeBounds(range: DateRangeKey = "30d"): DateRangeBounds {
  const endDate = new Date();
  const startDate = new Date(endDate);

  switch (range) {
    case "7d":
      startDate.setDate(endDate.getDate() - 7);
      return { startDate, endDate, label: "Last 7 days" };
    case "90d":
      startDate.setDate(endDate.getDate() - 90);
      return { startDate, endDate, label: "Last 90 days" };
    case "1y":
      startDate.setFullYear(endDate.getFullYear() - 1);
      return { startDate, endDate, label: "Last 12 months" };
    case "30d":
    default:
      startDate.setDate(endDate.getDate() - 30);
      return { startDate, endDate, label: "Last 30 days" };
  }
}

export function formatShortDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
