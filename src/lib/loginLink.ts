// อ่านโทเคนจากส่วนหลัง # ของลิงก์ที่บอทส่งให้
export const parseLoginToken = (hash: string): string | null => /^#token=([A-Za-z0-9_-]{1,100})$/.exec(hash)?.[1] ?? null;
