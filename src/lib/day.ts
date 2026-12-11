// วันที่ "YYYY-MM-DD" ตามเขตเวลาของผู้ใช้
const DAY_MS = 86_400_000;

export const localDate = (iso: string, timezone: string): string => {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date(iso));
    const get = (type: string) => parts.find((p) => p.type === type)?.value;
    return `${get("year")}-${get("month")}-${get("day")}`;
};

export const dayLabel = (date: string): string =>
    new Intl.DateTimeFormat("th-TH", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
        new Date(`${date}T00:00:00Z`),
    );

// เปลี่ยนวันที่โดยคงเวลาเดิมของวันไว้: เลื่อนเป็นจำนวนวันเต็ม
export const moveToDate = (iso: string, fromDate: string, toDate: string): string => {
    const days = Math.round((Date.parse(`${toDate}T00:00:00Z`) - Date.parse(`${fromDate}T00:00:00Z`)) / DAY_MS);
    return new Date(Date.parse(iso) + days * DAY_MS).toISOString();
};

// ช่วง from/to ของ GET /entries (วันที่ล้วน รวมวัน to)
export const monthBounds = (month: string): { from: string; to: string } => {
    const [y, m] = month.split("-").map(Number);
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return { from: `${month}-01`, to: `${month}-${String(lastDay).padStart(2, "0")}` };
};

// จัดกลุ่มรายการที่เรียงตามเวลาแล้วเป็นวันๆ
export const groupByDay = <T>(items: readonly T[], isoOf: (item: T) => string, timezone: string): { date: string; items: T[] }[] => {
    const groups: { date: string; items: T[] }[] = [];
    for (const item of items) {
        const date = localDate(isoOf(item), timezone);
        const last = groups.at(-1);
        if (last?.date === date) last.items.push(item);
        else groups.push({ date, items: [item] });
    }
    return groups;
};
