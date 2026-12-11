// รูปแบบข้อมูลจาก GET /api/v1/summary (เฉพาะฟิลด์ที่หน้าเว็บใช้)
export interface ICategoryRow {
    categoryId: string | null;
    name: string | null;
    icon: string | null;
    type: "expense" | "income";
    totalMinor: number;
    count: number;
}

export interface ISummaryRange {
    totals: { expenseMinor: number; incomeMinor: number; netMinor: number };
    byCategory: ICategoryRow[];
}

export interface ISummary {
    currency: string;
    current: ISummaryRange;
    previous: ISummaryRange;
}

export type EntryType = "expense" | "income" | "note";

export interface IEntry {
    id: string;
    type: EntryType;
    amountMinor?: number;
    currency: string;
    categoryId?: string;
    title: string;
    note?: string;
    occurredAt: string;
}

export interface ICategory {
    id: string;
    type: "expense" | "income";
    name: string;
    icon?: string;
    archivedAt?: string;
}

// ฟิลด์ที่ PATCH /entries/:id รับ (ส่งเฉพาะที่เปลี่ยน; null = ล้างค่า)
export interface IEntryPatch {
    title?: string;
    amountMinor?: number;
    categoryId?: string | null;
    note?: string | null;
    occurredAt?: string;
}

export interface IMeal {
    id: string;
    // draft = AI ประเมิน รอยืนยัน ห้ามนับในยอด
    status: "draft" | "confirmed";
    source: "manual" | "ai";
    items: { name: string; portion?: string; kcal: number }[];
    totalKcal: number;
    eatenAt: string;
}

export interface IMealPatch {
    name?: string;
    totalKcal?: number;
    eatenAt?: string;
    status?: "confirmed";
}
