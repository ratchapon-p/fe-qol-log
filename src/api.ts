// ทุกคำขอไป backend ผ่านที่นี่: path เดียวกับหน้าเว็บ เบราว์เซอร์แนบ cookie และ Origin ให้เอง
export class ApiError extends Error {
    constructor(
        readonly status: number,
        readonly code: string,
    ) {
        super(`${status} ${code}`);
    }
}

type Method = "GET" | "POST" | "PATCH" | "DELETE";

interface IPayload<T> {
    data?: T;
    code?: string;
    pagination?: { total: number };
}

const send = async <T>(path: string, init: { method?: Method; body?: unknown }): Promise<IPayload<T>> => {
    let res: Response;
    try {
        res = await fetch(path, {
            method: init.method ?? "GET",
            ...(init.body === undefined
                ? {}
                : { headers: { "content-type": "application/json" }, body: JSON.stringify(init.body) }),
        });
    } catch {
        throw new ApiError(0, "NETWORK");
    }

    // backend ปิดอยู่: proxy ตอบ 5xx ที่ไม่ใช่ JSON
    const payload = (await res.json().catch(() => null)) as IPayload<T> | null;
    if (!res.ok || payload === null) throw new ApiError(res.status, payload?.code ?? "NETWORK");
    return payload;
};

export const request = async <T>(path: string, init: { method?: Method; body?: unknown } = {}): Promise<T> =>
    (await send<T>(path, init)).data as T;

// endpoint แบบรายการ: ได้จำนวนทั้งหมดมาด้วย
export const requestPage = async <T>(path: string): Promise<{ items: T[]; total: number }> => {
    const payload = await send<T[]>(path, {});
    return { items: payload.data ?? [], total: payload.pagination?.total ?? 0 };
};

export const errorText = (error: unknown): string => {
    if (error instanceof ApiError) {
        if (error.code === "NETWORK") return "ติดต่อ server ไม่ได้ ลองใหม่อีกครั้ง";
        if (error.status === 429) return "เรียกบ่อยเกินไป รอสักครู่แล้วลองใหม่";
        if (error.status === 404) return "ไม่พบรายการนี้ อาจถูกลบไปแล้ว";
    }
    return "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง";
};
