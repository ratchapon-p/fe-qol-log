// ช่องกรอกเป็นบาท ส่ง backend เป็นสตางค์ (จำนวนเต็ม ไม่ผ่าน float)
export const MAX_AMOUNT_MINOR = 10_000_000_000;

// null = ไม่ใช่ยอดที่ใช้ได้ (ต้องมากกว่า 0 ทศนิยมไม่เกินสองตำแหน่ง ไม่เกินเพดานของ backend)
export const parseBaht = (text: string): number | null => {
    const m = /^(\d{1,3}(?:,\d{3})*|\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
    if (!m) return null;
    const minor = Number(m[1].replaceAll(",", "")) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
    return minor > 0 && minor <= MAX_AMOUNT_MINOR ? minor : null;
};

export const toBahtText = (minor: number): string => {
    const satang = minor % 100;
    return `${Math.floor(minor / 100)}${satang ? `.${String(satang).padStart(2, "0")}` : ""}`;
};
