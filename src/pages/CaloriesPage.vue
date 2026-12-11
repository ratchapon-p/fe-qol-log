<script setup lang="ts">
import { computed } from "vue";
import AppHeader from "../components/AppHeader.vue";
import DailyKcalChart from "../components/DailyKcalChart.vue";
import ListStatus from "../components/ListStatus.vue";
import MealForm from "../components/MealForm.vue";
import MonthNav from "../components/MonthNav.vue";
import NoticeBar from "../components/NoticeBar.vue";
import { useMonthList } from "../composables/useMonthList";
import { dayLabel, groupByDay, localDate } from "../lib/day";
import { averageKcal, dailyKcal, formatKcal, mealName } from "../lib/meal";
import type { IMeal } from "../types";

const { month, timezone, items, ready, loading, busy, failure, editing, notice, load, save, remove, undo, toggle } =
    useMonthList<IMeal>("/api/v1/meals", (m) => m.eatenAt);

const days = computed(() => dailyKcal(items.value, month.value, timezone.value));
const today = computed(() => localDate(new Date().toISOString(), timezone.value));
// undefined = กำลังดูเดือนอื่นที่ไม่ใช่เดือนนี้
const todayRow = computed(() => days.value.find((d) => d.date === today.value));
const drafts = computed(() => items.value.filter((m) => m.status === "draft").length);

const groups = computed(() => groupByDay(items.value, (m) => m.eatenAt, timezone.value));
const totalOf = (date: string) => days.value.find((d) => d.date === date)?.kcal ?? 0;
</script>

<template>
    <AppHeader />
    <MonthNav />
    <ListStatus
        :failure="failure"
        :ready="ready"
        :empty="!items.length"
        empty-text="ยังไม่มีมื้ออาหารในเดือนนี้ จดได้ในบอท เช่น ข้าวมันไก่ 600แคล"
        @retry="load"
    />

    <div v-if="items.length" class="mt-4 space-y-4 pb-20" :class="{ 'opacity-50': loading && ready }">
        <section class="rounded-xl border border-line bg-surface p-4">
            <dl class="grid grid-cols-2 gap-4">
                <div v-if="todayRow">
                    <dt class="text-sm text-muted">วันนี้</dt>
                    <dd class="text-3xl font-semibold">{{ formatKcal(todayRow.kcal) }}</dd>
                    <dd class="text-sm text-muted">kcal</dd>
                </div>
                <div>
                    <dt class="text-sm text-muted">เฉลี่ยต่อวันที่มีบันทึก</dt>
                    <dd class="text-3xl font-semibold">{{ formatKcal(averageKcal(days)) }}</dd>
                    <dd class="text-sm text-muted">kcal</dd>
                </div>
            </dl>
            <p v-if="drafts" class="mt-3 border-t border-line pt-3 text-sm">⚠ มี {{ drafts }} มื้อรอยืนยัน ยังไม่นับในยอด</p>
        </section>

        <DailyKcalChart :key="month" :days="days" :initial-date="today" />

        <section v-for="day in groups" :key="day.date">
            <h3 class="flex justify-between px-1 text-sm text-muted">
                <span>{{ dayLabel(day.date) }}</span>
                <span class="tabular-nums">{{ formatKcal(totalOf(day.date)) }} kcal</span>
            </h3>
            <ul class="mt-1 divide-y divide-line rounded-xl border border-line bg-surface">
                <li v-for="meal in day.items" :key="meal.id" class="px-3">
                    <button
                        type="button"
                        class="flex w-full items-center gap-3 py-3 text-left"
                        :aria-expanded="editing === meal.id"
                        @click="toggle(meal.id)"
                    >
                        <span class="min-w-0 flex-1">
                            <span class="block truncate">{{ mealName(meal) }}</span>
                            <span v-if="meal.status === 'draft' || meal.source === 'ai'" class="block text-sm text-muted">
                                {{ meal.source === "ai" ? "AI ประเมิน" : "" }}{{ meal.status === "draft" ? " · รอยืนยัน" : "" }}
                            </span>
                        </span>
                        <span class="shrink-0 tabular-nums" :class="{ 'text-muted': meal.status === 'draft' }">
                            {{ formatKcal(meal.totalKcal) }}
                        </span>
                    </button>
                    <MealForm
                        v-if="editing === meal.id"
                        class="pb-3"
                        :meal="meal"
                        :timezone="timezone"
                        :busy="busy"
                        @save="(patch) => save(meal.id, patch)"
                        @cancel="editing = null"
                        @remove="remove(meal.id, mealName(meal))"
                    />
                </li>
            </ul>
        </section>
    </div>

    <NoticeBar v-if="notice" :notice="notice" :busy="busy" @undo="undo" @close="notice = null" />
</template>
