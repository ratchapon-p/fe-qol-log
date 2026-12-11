import { describe, expect, test } from "vitest";
import type { IEntry } from "../types";
import { MAX_AMOUNT_MINOR, parseBaht, toBahtText } from "./amount";
import { localDate, monthBounds, moveToDate } from "./day";
import { buildPatch, toForm } from "./entryForm";

const TZ = "Asia/Bangkok";
// 31 ธ.ค. 23:30 UTC = 1 ม.ค. 06:30 ที่กรุงเทพ
const entry: IEntry = {
    id: "1",
    type: "expense",
    amountMinor: 6550,
    currency: "THB",
    categoryId: "c1",
    title: "กาแฟ",
    occurredAt: "2026-12-31T23:30:00.000Z",
};

describe("ยอดเงินที่กรอก", () => {
    test("บาทเป็นสตางค์แบบจำนวนเต็ม", () => {
        expect(parseBaht("65")).toBe(6500);
        expect(parseBaht(" 65.5 ")).toBe(6550);
        expect(parseBaht("1,234.05")).toBe(123405);
        expect(parseBaht("0.29")).toBe(29);
        expect(parseBaht(String(MAX_AMOUNT_MINOR / 100))).toBe(MAX_AMOUNT_MINOR);
    });

    test("ค่าที่ไม่รับ", () => {
        for (const bad of ["", "0", "-5", "1.234", "12,34", "1e3", "abc", "100000000.01"]) expect(parseBaht(bad)).toBeNull();
    });

    test("แสดงกลับในช่องกรอก", () => {
        expect(toBahtText(6500)).toBe("65");
        expect(toBahtText(6505)).toBe("65.05");
    });
});

describe("วันที่", () => {
    test("ตามเขตเวลาผู้ใช้ และเลื่อนวันโดยคงเวลาเดิม", () => {
        expect(localDate(entry.occurredAt, TZ)).toBe("2027-01-01");
        const moved = moveToDate(entry.occurredAt, "2027-01-01", "2026-12-30");
        expect(moved).toBe("2026-12-29T23:30:00.000Z");
        expect(localDate(moved, TZ)).toBe("2026-12-30");
    });

    test("ช่วงของเดือน", () => {
        expect(monthBounds("2026-12")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
        expect(monthBounds("2028-02")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
    });
});

describe("buildPatch", () => {
    const form = () => toForm(entry, TZ);

    test("ไม่เปลี่ยนอะไร = patch ว่าง", () => {
        expect(buildPatch(entry, form(), TZ)).toEqual({ patch: {} });
    });

    test("ส่งเฉพาะที่เปลี่ยน; หมวดว่างและโน้ตว่าง = null", () => {
        expect(buildPatch(entry, { ...form(), amount: "70" }, TZ)).toEqual({ patch: { amountMinor: 7000 } });
        expect(buildPatch(entry, { ...form(), categoryId: "" }, TZ)).toEqual({ patch: { categoryId: null } });
        expect(buildPatch({ ...entry, note: "x" }, { ...form(), note: "  " }, TZ)).toEqual({ patch: { note: null } });
        expect(buildPatch(entry, { ...form(), title: " ลาเต้ ", date: "2027-01-02" }, TZ)).toEqual({
            patch: { title: "ลาเต้", occurredAt: "2027-01-01T23:30:00.000Z" },
        });
    });

    test("ค่าไม่ครบหรือผิด = error", () => {
        for (const bad of [{ title: " " }, { amount: "0" }, { amount: "" }, { date: "" }]) {
            expect(buildPatch(entry, { ...form(), ...bad }, TZ)).toHaveProperty("error");
        }
    });

    test("โน้ตไม่ส่งยอดและหมวด", () => {
        const note: IEntry = { id: "2", type: "note", currency: "THB", title: "ประชุม", occurredAt: entry.occurredAt };
        expect(buildPatch(note, { ...toForm(note, TZ), amount: "5", categoryId: "c1", title: "นัด" }, TZ)).toEqual({
            patch: { title: "นัด" },
        });
    });
});
