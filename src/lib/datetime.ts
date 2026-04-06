type DisplayParts = {
  day: number;
  hours?: number;
  minutes?: number;
  month: number;
  year: number;
};

const FRONTMATTER_DATE_META = Symbol("frontmatter-date-meta");
const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATETIME_RE =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

type FrontmatterDateMeta = {
  hasExplicitTime: boolean;
  parts: DisplayParts;
};

class FrontmatterDate extends Date {
  [FRONTMATTER_DATE_META]: FrontmatterDateMeta;

  constructor(value: number | string | Date, meta: FrontmatterDateMeta) {
    super(value);
    this[FRONTMATTER_DATE_META] = meta;
  }
}

function isValidDate(value: Date): boolean {
  return !Number.isNaN(value.getTime());
}

function createDateOnly(year: number, month: number, day: number): FrontmatterDate {
  return new FrontmatterDate(Date.UTC(year, month - 1, day), {
    hasExplicitTime: false,
    parts: { year, month, day },
  });
}

function createDateTime(
  value: string | Date,
  year: number,
  month: number,
  day: number,
  hours: number,
  minutes: number,
): FrontmatterDate {
  return new FrontmatterDate(value, {
    hasExplicitTime: true,
    parts: { year, month, day, hours, minutes },
  });
}

function getDateParts(date: Date): DisplayParts {
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const hasExplicitTime =
    hours !== 0 ||
    minutes !== 0 ||
    date.getUTCSeconds() !== 0 ||
    date.getUTCMilliseconds() !== 0;

  if (!hasExplicitTime) {
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
    };
  }

  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hours: date.getHours(),
    minutes: date.getMinutes(),
  };
}

function getFrontmatterDateMeta(date: Date): FrontmatterDateMeta {
  if (FRONTMATTER_DATE_META in date) {
    return (date as FrontmatterDate)[FRONTMATTER_DATE_META];
  }

  const parts = getDateParts(date);

  return {
    hasExplicitTime: typeof parts.hours === "number" && typeof parts.minutes === "number",
    parts,
  };
}

export function parseFrontmatterDate(value: unknown): Date | undefined {
  if (value === "" || value === null || typeof value === "undefined") {
    return undefined;
  }

  if (value instanceof Date) {
    if (!isValidDate(value)) {
      return undefined;
    }

    const parts = getDateParts(value);
    if (typeof parts.hours === "number" && typeof parts.minutes === "number") {
      return createDateTime(
        value,
        parts.year,
        parts.month,
        parts.day,
        parts.hours,
        parts.minutes,
      );
    }

    return createDateOnly(parts.year, parts.month, parts.day);
  }

  if (typeof value !== "string") {
    return undefined;
  }

  const dateOnlyMatch = value.match(DATE_ONLY_RE);
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    return createDateOnly(Number(year), Number(month), Number(day));
  }

  const dateTimeMatch = value.match(DATETIME_RE);
  if (dateTimeMatch) {
    const parsed = new Date(value);
    if (!isValidDate(parsed)) {
      return undefined;
    }

    const [, year, month, day, hours, minutes] = dateTimeMatch;
    return createDateTime(
      parsed,
      Number(year),
      Number(month),
      Number(day),
      Number(hours),
      Number(minutes),
    );
  }

  const parsed = new Date(value);
  if (!isValidDate(parsed)) {
    return undefined;
  }

  const parts = getDateParts(parsed);
  if (typeof parts.hours === "number" && typeof parts.minutes === "number") {
    return createDateTime(
      parsed,
      parts.year,
      parts.month,
      parts.day,
      parts.hours,
      parts.minutes,
    );
  }

  return createDateOnly(parts.year, parts.month, parts.day);
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatDateTimeZh(date?: Date): string {
  if (!date) {
    return "";
  }

  const { hasExplicitTime, parts } = getFrontmatterDateMeta(date);
  const base = `${parts.year}年${parts.month}月${parts.day}日`;

  if (!hasExplicitTime || typeof parts.hours !== "number" || typeof parts.minutes !== "number") {
    return base;
  }

  return `${base} ${pad2(parts.hours)}:${pad2(parts.minutes)}`;
}
