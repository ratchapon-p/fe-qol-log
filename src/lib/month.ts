// เดือนรูปแบบ "YYYY-MM" ตามที่ GET /summary รับ
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export const isMonth = (value: unknown): value is string => typeof value === "string" && MONTH.test(value);

// เดือนปัจจุบันตามเขตเวลาของผู้ใช้ (ไม่ใช่ของเครื่องที่เปิดเว็บ)
export const currentMonth = (timezone: string, now: Date = new Date()): string => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit" }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value;
    return `${get("year")}-${get("month")}`;
};

export const shiftMonth = (month: string, delta: number): string => {
    const [y, m] = month.split("-").map(Number);
    const index = y * 12 + (m - 1) + delta;
    return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
};

export const monthLabel = (month: string): string => {
    const [y, m] = month.split("-").map(Number);
    return new Intl.DateTimeFormat("th-TH", { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, 1));
};
