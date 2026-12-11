import { describe, expect, test } from "vitest";
import { parseLoginToken } from "./loginLink";
import { compareAmounts, formatMoney } from "./money";
import { currentMonth, isMonth, monthLabel, shiftMonth } from "./month";

describe("parseLoginToken", () => {
    test("รับเฉพาะ #token=...", () => {
        expect(parseLoginToken("#token=Ab_-09")).toBe("Ab_-09");
        for (const hash of ["", "#", "#token=", "#token=a b", "#token=a&x=1", "?token=abc"]) {
            expect(parseLoginToken(hash)).toBeNull();
        }
    });
});

describe("เงิน", () => {
    test("แปลงสตางค์เป็นบาท", () => {
        expect(formatMoney(6550, "THB")).toContain("65.50");
        expect(formatMoney(-100000, "THB")).toContain("1,000.00");
    });

    test("เทียบกับเดือนก่อน", () => {
        expect(compareAmounts(150, 100)).toEqual({ direction: "up", diffMinor: 50, percent: 50 });
        expect(compareAmounts(50, 100)).toEqual({ direction: "down", diffMinor: 50, percent: 50 });
        expect(compareAmounts(100, 100)).toEqual({ direction: "same", diffMinor: 0, percent: 0 });
        expect(compareAmounts(100, 0)).toEqual({ direction: "up", diffMinor: 100, percent: null });
    });
});

describe("เดือน", () => {
    test("เดือนปัจจุบันตามเขตเวลาผู้ใช้", () => {
        const now = new Date("2026-12-31T18:00:00Z");
        expect(currentMonth("Asia/Bangkok", now)).toBe("2027-01");
        expect(currentMonth("UTC", now)).toBe("2026-12");
    });

    test("เลื่อนข้ามปี และตรวจรูปแบบ", () => {
        expect(shiftMonth("2026-01", -1)).toBe("2025-12");
        expect(shiftMonth("2026-12", 1)).toBe("2027-01");
        expect(isMonth("2026-12")).toBe(true);
        for (const bad of ["2026-13", "2026-1", "x", undefined, ["2026-01"]]) expect(isMonth(bad)).toBe(false);
        expect(monthLabel("2026-12")).toContain("2569");
    });
});
