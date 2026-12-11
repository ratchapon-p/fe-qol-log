import { shallowRef } from "vue";
import { ApiError, request } from "./api";

export interface IMe {
    timezone: string;
    currency: string;
}

// ผู้ใช้ที่ล็อกอินอยู่ (cookie อ่านจาก JavaScript ไม่ได้ จึงต้องถาม backend)
export const me = shallowRef<IMe | null>(null);

export const loadMe = async (): Promise<IMe | null> => {
    if (me.value) return me.value;
    try {
        me.value = await request<IMe>("/api/v1/me");
    } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) throw error;
    }
    return me.value;
};

export const login = async (token: string): Promise<void> => {
    await request("/auth/login", { method: "POST", body: { token } });
    me.value = null;
};

export const logout = async (): Promise<void> => {
    await request("/auth/logout", { method: "POST" });
    me.value = null;
};
