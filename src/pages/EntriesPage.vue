<script setup lang="ts">
import { computed, shallowRef } from "vue";
import { request } from "../api";
import AppHeader from "../components/AppHeader.vue";
import EntryForm from "../components/EntryForm.vue";
import ListStatus from "../components/ListStatus.vue";
import MonthNav from "../components/MonthNav.vue";
import NoticeBar from "../components/NoticeBar.vue";
import { useMonthList } from "../composables/useMonthList";
import { dayLabel, groupByDay } from "../lib/day";
import { formatMoney } from "../lib/money";
import type { ICategory, IEntry } from "../types";

const { timezone, items, ready, loading, busy, failure, editing, notice, load, save, remove, undo, toggle } =
    useMonthList<IEntry>("/api/v1/entries", (e) => e.occurredAt);

// หมวดใช้แค่แสดงไอคอนและตัวเลือกในฟอร์ม: โหลดไม่ได้ก็ยังดูรายการได้
const categories = shallowRef<ICategory[]>([]);
request<ICategory[]>("/api/v1/categories?includeArchived=true")
    .then((found) => (categories.value = found))
    .catch(() => {});

const days = computed(() => groupByDay(items.value, (e) => e.occurredAt, timezone.value));

const iconOf = (entry: IEntry) =>
    entry.type === "note" ? "📝" : (categories.value.find((c) => c.id === entry.categoryId)?.icon ?? "•");

const amountText = (entry: IEntry) =>
    entry.amountMinor === undefined
        ? ""
        : `${entry.type === "income" ? "+" : ""}${formatMoney(entry.amountMinor, entry.currency)}`;
</script>

<template>
    <AppHeader />
    <MonthNav />
    <ListStatus :failure="failure" :ready="ready" :empty="!items.length" empty-text="ยังไม่มีรายการในเดือนนี้" @retry="load" />

    <div class="mt-4 space-y-4 pb-20" :class="{ 'opacity-50': loading && ready }">
        <section v-for="day in days" :key="day.date">
            <h3 class="px-1 text-sm text-muted">{{ dayLabel(day.date) }}</h3>
            <ul class="mt-1 divide-y divide-line rounded-xl border border-line bg-surface">
                <li v-for="entry in day.items" :key="entry.id" class="px-3">
                    <button
                        type="button"
                        class="flex w-full items-center gap-3 py-3 text-left"
                        :aria-expanded="editing === entry.id"
                        @click="toggle(entry.id)"
                    >
                        <span aria-hidden="true">{{ iconOf(entry) }}</span>
                        <span class="min-w-0 flex-1">
                            <span class="block truncate">{{ entry.title }}</span>
                            <span v-if="entry.note" class="block truncate text-sm text-muted">{{ entry.note }}</span>
                        </span>
                        <span class="shrink-0 tabular-nums" :class="{ 'font-semibold': entry.type === 'income' }">
                            {{ amountText(entry) }}
                        </span>
                    </button>
                    <EntryForm
                        v-if="editing === entry.id"
                        class="pb-3"
                        :entry="entry"
                        :categories="categories"
                        :timezone="timezone"
                        :busy="busy"
                        @save="(patch) => save(entry.id, patch)"
                        @cancel="editing = null"
                        @remove="remove(entry.id, entry.title)"
                    />
                </li>
            </ul>
        </section>
    </div>

    <NoticeBar v-if="notice" :notice="notice" :busy="busy" @undo="undo" @close="notice = null" />
</template>
