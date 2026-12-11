<script setup lang="ts">
import { computed, ref } from "vue";
import { dayLabel } from "../lib/day";
import { formatKcal, type IDayKcal } from "../lib/meal";

// กราฟแท่งชุดข้อมูลเดียว: แตะหรือชี้ที่วันเพื่ออ่านค่า ตัวเลขทุกวันมีในรายการด้านล่างด้วย
const props = defineProps<{ days: IDayKcal[]; initialDate: string }>();

const picked = ref<string | null>(null);
const selected = computed(
    () =>
        props.days.find((d) => d.date === (picked.value ?? props.initialDate)) ??
        props.days.findLast((d) => d.meals > 0) ??
        props.days[0],
);
const peak = computed(() => Math.max(1, ...props.days.map((d) => d.kcal)));
</script>

<template>
    <section class="rounded-xl border border-line bg-surface p-4">
        <h3 class="font-semibold">แคลอรี่รายวัน</h3>
        <p class="mt-1 text-sm" aria-live="polite">
            {{ dayLabel(selected.date) }}:
            <span class="font-semibold">{{ selected.meals ? `${formatKcal(selected.kcal)} kcal` : "ไม่มีบันทึก" }}</span>
        </p>

        <p class="mt-3 border-b border-line text-right text-xs text-muted">สูงสุด {{ formatKcal(peak) }}</p>
        <div class="flex h-28 items-end gap-0.5 border-b border-line">
            <button
                v-for="d in days"
                :key="d.date"
                type="button"
                class="flex h-full min-w-0 flex-1 items-end border-b-4"
                :class="d.date === selected.date ? 'border-ink' : 'border-transparent'"
                :aria-label="`${dayLabel(d.date)} ${d.meals ? `${formatKcal(d.kcal)} kcal` : 'ไม่มีบันทึก'}`"
                @click="picked = d.date"
                @mouseenter="picked = d.date"
                @focus="picked = d.date"
            >
                <span v-if="d.meals" class="block min-h-0.5 w-full rounded-t bg-accent" :style="{ height: `${(d.kcal / peak) * 100}%` }"></span>
            </button>
        </div>
        <div class="mt-1 flex justify-between text-xs text-muted" aria-hidden="true">
            <span>1</span>
            <span>15</span>
            <span>{{ days.length }}</span>
        </div>
    </section>
</template>
