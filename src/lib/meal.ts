import type { IMeal, IMealPatch } from "../types";
import { localDate, monthBounds, moveToDate } from "./day";

export const MAX_MEAL_KCAL = 20_000;

export const mealName = (meal: IMeal): string => meal.items.map((i) => i.name).join(", ");

export const formatKcal = (kcal: number): string => kcal.toLocaleString("th-TH");

export interface IDayKcal {
    date: string;
    day: number;
    kcal: number;
    meals: number;
}

// ทุกวันของเดือน (วันที่ไม่มีบันทึกเป็น 0) นับเฉพาะมื้อที่ยืนยันแล้ว
export const dailyKcal = (meals: readonly IMeal[], month: string, timezone: string): IDayKcal[] => {
    const lastDay = Number(monthBounds(month).to.slice(8));
    const days = Array.from({ length: lastDay }, (_, i) => ({
        date: `${month}-${String(i + 1).padStart(2, "0")}`,
        day: i + 1,
        kcal: 0,
        meals: 0,
    }));
    for (const meal of meals) {
        const date = localDate(meal.eatenAt, timezone);
        if (meal.status !== "confirmed" || !date.startsWith(month)) continue;
        const slot = days[Number(date.slice(8)) - 1];
        slot.kcal += meal.totalKcal;
        slot.meals++;
    }
    return days;
};

// เฉลี่ยเฉพาะวันที่มีบันทึก (วันที่ลืมจดไม่ใช่วันที่ไม่ได้กิน)
export const averageKcal = (days: readonly IDayKcal[]): number => {
    const logged = days.filter((d) => d.meals > 0);
    return logged.length ? Math.round(logged.reduce((sum, d) => sum + d.kcal, 0) / logged.length) : 0;
};

export interface IMealForm {
    name: string;
    kcal: string;
    date: string;
}

export const toMealForm = (meal: IMeal, timezone: string): IMealForm => ({
    name: meal.items.length === 1 ? meal.items[0].name : "",
    kcal: String(meal.totalKcal),
    date: localDate(meal.eatenAt, timezone),
});

// เอาเฉพาะฟิลด์ที่เปลี่ยน; มื้อที่รอยืนยัน การกดบันทึกคือการยืนยัน
export const buildMealPatch = (
    meal: IMeal,
    form: IMealForm,
    timezone: string,
): { patch: IMealPatch } | { error: string } => {
    const before = toMealForm(meal, timezone);
    const patch: IMealPatch = {};

    if (meal.items.length === 1) {
        const name = form.name.trim();
        if (!name) return { error: "ใส่ชื่ออาหาร" };
        if (name !== before.name) patch.name = name;
    }

    const text = form.kcal.trim().replaceAll(",", "");
    if (!/^\d+$/.test(text) || Number(text) > MAX_MEAL_KCAL) {
        return { error: `แคลอรี่ต้องเป็นจำนวนเต็ม 0–${formatKcal(MAX_MEAL_KCAL)}` };
    }
    if (Number(text) !== meal.totalKcal) patch.totalKcal = Number(text);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return { error: "เลือกวันที่" };
    if (form.date !== before.date) patch.eatenAt = moveToDate(meal.eatenAt, before.date, form.date);

    if (meal.status === "draft") patch.status = "confirmed";
    return { patch };
};
