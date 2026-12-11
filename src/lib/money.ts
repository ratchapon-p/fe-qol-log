// backend ส่งเงินเป็นจำนวนเต็มหน่วยย่อย (สตางค์)
export const formatMoney = (amountMinor: number, currency: string): string =>
    new Intl.NumberFormat("th-TH", { style: "currency", currency }).format(amountMinor / 100);

export interface IChange {
    direction: "up" | "down" | "same";
    diffMinor: number;
    // null = เดือนก่อนเป็น 0 เทียบเป็นร้อยละไม่ได้
    percent: number | null;
}

export const compareAmounts = (currentMinor: number, previousMinor: number): IChange => {
    const diff = currentMinor - previousMinor;
    return {
        direction: diff > 0 ? "up" : diff < 0 ? "down" : "same",
        diffMinor: Math.abs(diff),
        percent: previousMinor === 0 ? null : Math.round((Math.abs(diff) / previousMinor) * 100),
    };
};
