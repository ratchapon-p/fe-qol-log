import { computed, ref, shallowRef, watch } from "vue";
import { errorText, request, requestPage } from "../api";
import { localDate, monthBounds } from "../lib/day";
import { monthLabel } from "../lib/month";
import { loadMe, me } from "../session";
import { useAuthRedirect } from "./useAuthRedirect";
import { useMonth } from "./useMonth";

const PAGE_SIZE = 100;

export interface INotice {
    text: string;
    // มีค่า = กดเลิกลบได้
    undoId?: string;
}

// รายการของเดือนที่เลือก พร้อมแก้/ลบ/กู้คืน ใช้ร่วมกันระหว่างหน้ารายการเงินและหน้าแคลอรี่
export const useMonthList = <T extends { id: string }>(path: string, dateOf: (item: T) => string) => {
    const { month } = useMonth();
    const { goToLogin, expired } = useAuthRedirect();

    const items = shallowRef<T[]>([]);
    const ready = ref(false);
    const loading = ref(false);
    const busy = ref(false);
    const failure = ref("");
    const editing = ref<string | null>(null);
    const notice = ref<INotice | null>(null);
    const timezone = computed(() => me.value?.timezone ?? "Asia/Bangkok");

    let latest = 0;
    // โหลดทั้งเดือนใหม่ทุกครั้ง: ยอดรวมต้องครบ และหลังลบ/กู้คืนเลขหน้าเดิมจะเลื่อนจนรายการหายหรือซ้ำ
    const load = async () => {
        const seq = ++latest;
        loading.value = true;
        failure.value = "";
        try {
            if (!(await loadMe())) return await goToLogin();
            const { from, to } = monthBounds(month.value);
            const found: T[] = [];
            for (let page = 1; ; page++) {
                const result = await requestPage<T>(`${path}?from=${from}&to=${to}&limit=${PAGE_SIZE}&page=${page}`);
                found.push(...result.items);
                if (!result.items.length || found.length >= result.total) break;
            }
            if (seq !== latest) return;
            items.value = found;
            ready.value = true;
        } catch (error) {
            if ((await expired(error)) || seq !== latest) return;
            failure.value = errorText(error);
        } finally {
            if (seq === latest) loading.value = false;
        }
    };

    watch(
        month,
        () => {
            editing.value = null;
            ready.value = false;
            items.value = [];
            return load();
        },
        { immediate: true },
    );

    // ทำคำสั่งที่เปลี่ยนข้อมูลแล้วโหลดรายการใหม่
    const change = async (action: () => Promise<void>) => {
        busy.value = true;
        failure.value = "";
        try {
            await action();
            await load();
        } catch (error) {
            if (await expired(error)) return;
            // เช่น ถูกลบจากบอทไปแล้ว: โหลดใหม่ให้เห็นของจริง แล้วค่อยบอกว่าไม่สำเร็จ
            await load();
            failure.value = errorText(error);
        } finally {
            busy.value = false;
        }
    };

    const save = (id: string, patch: object) =>
        change(async () => {
            const updated = await request<T>(`${path}/${id}`, { method: "PATCH", body: patch });
            editing.value = null;
            const moved = localDate(dateOf(updated), timezone.value).slice(0, 7);
            notice.value = {
                text: moved === month.value ? "บันทึกแล้ว" : `บันทึกแล้ว รายการย้ายไปเดือน ${monthLabel(moved)}`,
            };
        });

    const remove = (id: string, label: string) =>
        change(async () => {
            await request(`${path}/${id}`, { method: "DELETE" });
            editing.value = null;
            notice.value = { text: `ลบ "${label}" แล้ว`, undoId: id };
        });

    const undo = (id: string) =>
        change(async () => {
            await request(`${path}/${id}/restore`, { method: "POST" });
            notice.value = { text: "กู้คืนแล้ว" };
        });

    const toggle = (id: string) => {
        editing.value = editing.value === id ? null : id;
        // แถบข้อความอยู่ล่างจอ จะบังฟอร์ม: ปิดให้ ยกเว้นที่ยังมีปุ่มเลิกลบ
        if (notice.value && !notice.value.undoId) notice.value = null;
    };

    return { month, timezone, items, ready, loading, busy, failure, editing, notice, load, save, remove, undo, toggle };
};
