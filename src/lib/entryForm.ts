import type { IEntry, IEntryPatch } from "../types";
import { parseBaht, toBahtText } from "./amount";
import { localDate, moveToDate } from "./day";

export interface IEntryForm {
    title: string;
    amount: string;
    categoryId: string; // "" = ไม่มีหมวด
    date: string;
    note: string;
}

export const toForm = (entry: IEntry, timezone: string): IEntryForm => ({
    title: entry.title,
    amount: entry.amountMinor === undefined ? "" : toBahtText(entry.amountMinor),
    categoryId: entry.categoryId ?? "",
    date: localDate(entry.occurredAt, timezone),
    note: entry.note ?? "",
});

// เอาเฉพาะฟิลด์ที่เปลี่ยน จะได้ไม่เขียนทับสิ่งที่ถูกแก้จากบอทระหว่างเปิดฟอร์มค้างไว้
export const buildPatch = (
    entry: IEntry,
    form: IEntryForm,
    timezone: string,
): { patch: IEntryPatch } | { error: string } => {
    const before = toForm(entry, timezone);
    const patch: IEntryPatch = {};

    const title = form.title.trim();
    if (!title) return { error: "ใส่ชื่อรายการ" };
    if (title !== before.title) patch.title = title;

    // โน้ตไม่มียอดและหมวด
    if (entry.type !== "note") {
        const amountMinor = parseBaht(form.amount);
        if (amountMinor === null) return { error: "ยอดเงินต้องเป็นตัวเลขมากกว่า 0 ทศนิยมไม่เกินสองตำแหน่ง" };
        if (amountMinor !== entry.amountMinor) patch.amountMinor = amountMinor;
        if (form.categoryId !== before.categoryId) patch.categoryId = form.categoryId || null;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return { error: "เลือกวันที่" };
    if (form.date !== before.date) patch.occurredAt = moveToDate(entry.occurredAt, before.date, form.date);

    const note = form.note.trim();
    if (note !== before.note.trim()) patch.note = note || null;

    return { patch };
};
