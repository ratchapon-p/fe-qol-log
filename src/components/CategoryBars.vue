<script setup lang="ts">
import { computed } from "vue";
import { formatMoney } from "../lib/money";
import type { ICategoryRow } from "../types";

const props = defineProps<{ title: string; rows: ICategoryRow[]; currency: string }>();

// แท่งเทียบกับหมวดที่มากที่สุด ร้อยละเทียบกับยอดรวม ชื่อและตัวเลขเป็นข้อความทุกแถว (ไม่พึ่งสี)
const total = computed(() => props.rows.reduce((sum, r) => sum + r.totalMinor, 0));
const largest = computed(() => Math.max(...props.rows.map((r) => r.totalMinor)));
</script>

<template>
    <section class="rounded-xl border border-line bg-surface p-4">
        <h3 class="font-semibold">{{ title }}</h3>
        <ul class="mt-3 space-y-3">
            <li v-for="row in rows" :key="row.categoryId ?? 'none'">
                <div class="flex items-baseline justify-between gap-3 text-sm">
                    <span class="truncate">{{ row.icon }} {{ row.name ?? "ไม่มีหมวด" }}</span>
                    <span class="shrink-0 tabular-nums">
                        {{ formatMoney(row.totalMinor, currency) }}
                        <span class="ml-1 text-muted">{{ Math.round((row.totalMinor / total) * 100) }}%</span>
                    </span>
                </div>
                <div class="mt-1 h-2" aria-hidden="true">
                    <div class="h-full min-w-1 rounded-r bg-accent" :style="{ width: `${(row.totalMinor / largest) * 100}%` }"></div>
                </div>
            </li>
        </ul>
    </section>
</template>
