import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { currentMonth, isMonth, shiftMonth } from "../lib/month";
import { me } from "../session";

// เดือนที่กำลังดูอยู่ใน URL (?month=) จึงรีเฟรชหรือสลับหน้าแล้วยังเป็นเดือนเดิม
export const useMonth = () => {
    const route = useRoute();
    const router = useRouter();
    const thisMonth = computed(() => currentMonth(me.value?.timezone ?? "Asia/Bangkok"));
    const month = computed(() => (isMonth(route.query.month) ? route.query.month : thisMonth.value));
    const go = (delta: number) => router.push({ query: { month: shiftMonth(month.value, delta) } });
    return { month, thisMonth, go };
};
