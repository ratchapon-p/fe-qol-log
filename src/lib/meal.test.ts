import { describe, expect, test } from "vitest";
import type { IMeal } from "../types";
import { groupByDay } from "./day";
import { averageKcal, buildMealPatch, dailyKcal, toMealForm } from "./meal";

const TZ = "Asia/Bangkok";
const meal = (over: Partial<IMeal> = {}): IMeal => ({
    id: "1",
    status: "confirmed",
    source: "manual",
    items: [{ name: "ข้าวมันไก่", kcal: 600 }],
    totalKcal: 600,
    eatenAt: "2026-12-05T05:00:00.000Z",
    ...over,
});

describe("ยอดรายวัน", () => {
    test("นับเฉพาะที่ยืนยันแล้ว ตามวันของผู้ใช้ และครบทุกวันของเดือน", () => {
        const days = dailyKcal(
            [
                meal(),
                meal({ totalKcal: 100 }),
                meal({ status: "draft", totalKcal: 999 }),
                // 30 พ.ย. 17:30 UTC = 1 ธ.ค. ที่กรุงเทพ
                meal({ eatenAt: "2026-11-30T17:30:00.000Z", totalKcal: 300 }),
                meal({ eatenAt: "2026-11-30T16:00:00.000Z" }),
            ],
            "2026-12",
            TZ,
        );
        expect(days).toHaveLength(31);
        expect(days[4]).toEqual({ date: "2026-12-05", day: 5, kcal: 700, meals: 2 });
        expect(days[0].kcal).toBe(300);
        expect(averageKcal(days)).toBe(500);
        expect(averageKcal(dailyKcal([], "2026-12", TZ))).toBe(0);
    });

    test("จัดกลุ่มตามวัน", () => {
        const groups = groupByDay([meal(), meal(), meal({ eatenAt: "2026-12-04T05:00:00.000Z" })], (m) => m.eatenAt, TZ);
        expect(groups.map((g) => [g.date, g.items.length])).toEqual([["2026-12-05", 2], ["2026-12-04", 1]]);
    });
});

describe("buildMealPatch", () => {
    test("ส่งเฉพาะที่เปลี่ยน", () => {
        const m = meal();
        expect(buildMealPatch(m, toMealForm(m, TZ), TZ)).toEqual({ patch: {} });
        expect(buildMealPatch(m, { name: "ข้าวขาหมู", kcal: "1,200", date: "2026-12-04" }, TZ)).toEqual({
            patch: { name: "ข้าวขาหมู", totalKcal: 1200, eatenAt: "2026-12-04T05:00:00.000Z" },
        });
    });

    test("มื้อรอยืนยัน: บันทึก = ยืนยัน", () => {
        const draft = meal({ status: "draft", source: "ai" });
        expect(buildMealPatch(draft, toMealForm(draft, TZ), TZ)).toEqual({ patch: { status: "confirmed" } });
    });

    test("หลายรายการไม่ส่งชื่อ", () => {
        const many = meal({ items: [{ name: "ก", kcal: 1 }, { name: "ข", kcal: 2 }], totalKcal: 3 });
        expect(buildMealPatch(many, { ...toMealForm(many, TZ), kcal: "5" }, TZ)).toEqual({ patch: { totalKcal: 5 } });
    });

    test("ค่าผิด = error", () => {
        const m = meal();
        for (const bad of [{ name: " " }, { kcal: "" }, { kcal: "-1" }, { kcal: "1.5" }, { kcal: "20001" }, { date: "" }]) {
            expect(buildMealPatch(m, { ...toMealForm(m, TZ), ...bad }, TZ)).toHaveProperty("error");
        }
    });
});
