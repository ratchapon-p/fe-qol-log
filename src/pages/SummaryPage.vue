<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { errorText, request } from "../api";
import AppHeader from "../components/AppHeader.vue";
import CategoryBars from "../components/CategoryBars.vue";
import MonthNav from "../components/MonthNav.vue";
import { useAuthRedirect } from "../composables/useAuthRedirect";
import { useMonth } from "../composables/useMonth";
import { compareAmounts, formatMoney } from "../lib/money";
import { loadMe } from "../session";
import type { ISummary } from "../types";

const { month } = useMonth();
const { goToLogin, expired } = useAuthRedirect();

const summary = ref<ISummary | null>(null);
const failure = ref("");
const loading = ref(false);

let latest = 0;
const load = async () => {
    // กดเปลี่ยนเดือนรัวๆ: ใช้เฉพาะคำตอบของคำขอล่าสุด
    const seq = ++latest;
    loading.value = true;
    failure.value = "";
    try {
        if (!(await loadMe())) return await goToLogin();
        const data = await request<ISummary>(`/api/v1/summary?month=${month.value}`);
        if (seq === latest) summary.value = data;
    } catch (error) {
        if (await expired(error)) return;
        if (seq === latest) {
            summary.value = null;
            failure.value = errorText(error);
        }
    } finally {
        if (seq === latest) loading.value = false;
    }
};

watch(month, load, { immediate: true });

const money = (minor: number) => formatMoney(minor, summary.value?.currency ?? "THB");

const comparison = computed(() => {
    if (!summary.value) return "";
    const change = compareAmounts(summary.value.current.totals.expenseMinor, summary.value.previous.totals.expenseMinor);
    if (change.direction === "same") return "รายจ่ายเท่ากับเดือนก่อน";
    const verb = change.direction === "up" ? "มากกว่า" : "น้อยกว่า";
    const percent = change.percent === null ? "" : ` (${change.percent}%)`;
    return `รายจ่าย${verb}เดือนก่อนทั้งเดือน ${money(change.diffMinor)}${percent}`;
});

const rows = (type: "expense" | "income") => summary.value?.current.byCategory.filter((c) => c.type === type) ?? [];
</script>

<template>
    <AppHeader />
    <MonthNav />

    <div v-if="failure" role="alert" class="mt-6 text-center">
        <p>{{ failure }}</p>
        <button type="button" class="mt-3 rounded-lg border border-line bg-surface px-4 py-2" @click="load">ลองใหม่</button>
    </div>
    <p v-else-if="!summary" class="mt-6 text-center text-muted">กำลังโหลด…</p>

    <div v-else class="mt-4 space-y-4 transition-opacity" :class="{ 'opacity-50': loading }">
        <section class="rounded-xl border border-line bg-surface p-4">
            <p class="text-sm text-muted">รายจ่าย</p>
            <p class="text-3xl font-semibold">{{ money(summary.current.totals.expenseMinor) }}</p>
            <p class="mt-1 text-sm text-muted">{{ comparison }}</p>
            <dl class="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-4">
                <div>
                    <dt class="text-sm text-muted">รายรับ</dt>
                    <dd class="font-semibold">{{ money(summary.current.totals.incomeMinor) }}</dd>
                </div>
                <div>
                    <dt class="text-sm text-muted">คงเหลือ (รับ − จ่าย)</dt>
                    <dd class="font-semibold">{{ money(summary.current.totals.netMinor) }}</dd>
                </div>
            </dl>
        </section>

        <p v-if="!summary.current.byCategory.length" class="text-center text-muted">ยังไม่มีรายการในเดือนนี้</p>
        <CategoryBars v-if="rows('expense').length" title="รายจ่ายตามหมวด" :rows="rows('expense')" :currency="summary.currency" />
        <CategoryBars v-if="rows('income').length" title="รายรับตามหมวด" :rows="rows('income')" :currency="summary.currency" />
    </div>
</template>
