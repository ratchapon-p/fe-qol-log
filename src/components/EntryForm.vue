<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { buildPatch, toForm } from "../lib/entryForm";
import type { ICategory, IEntry, IEntryPatch } from "../types";

const props = defineProps<{ entry: IEntry; categories: ICategory[]; timezone: string; busy: boolean }>();
const emit = defineEmits<{ save: [patch: IEntryPatch]; cancel: []; remove: [] }>();

const form = reactive(toForm(props.entry, props.timezone));
const invalid = ref("");

// หมวดที่เลิกใช้แล้วแสดงเฉพาะเมื่อรายการนี้ใช้อยู่
const options = computed(() =>
    props.categories.filter((c) => c.type === props.entry.type && (!c.archivedAt || c.id === props.entry.categoryId)),
);

const submit = () => {
    const result = buildPatch(props.entry, form, props.timezone);
    if ("error" in result) {
        invalid.value = result.error;
        return;
    }
    invalid.value = "";
    if (Object.keys(result.patch).length === 0) emit("cancel");
    else emit("save", result.patch);
};
</script>

<template>
    <form class="space-y-3 border-t border-line pt-3" novalidate @submit.prevent="submit">
        <label class="block">
            <span class="text-sm text-muted">ชื่อรายการ</span>
            <input v-model="form.title" class="field" maxlength="200" />
        </label>
        <div class="grid grid-cols-2 gap-3">
            <label v-if="entry.type !== 'note'" class="block">
                <span class="text-sm text-muted">ยอด (บาท)</span>
                <input v-model="form.amount" class="field" inputmode="decimal" />
            </label>
            <label class="block">
                <span class="text-sm text-muted">วันที่</span>
                <input v-model="form.date" class="field" type="date" />
            </label>
        </div>
        <label v-if="entry.type !== 'note'" class="block">
            <span class="text-sm text-muted">หมวด</span>
            <select v-model="form.categoryId" class="field">
                <option value="">ไม่มีหมวด</option>
                <option v-for="c in options" :key="c.id" :value="c.id">{{ c.icon }} {{ c.name }}</option>
            </select>
        </label>
        <label class="block">
            <span class="text-sm text-muted">โน้ต</span>
            <textarea v-model="form.note" class="field" rows="2" maxlength="2000"></textarea>
        </label>

        <p v-if="invalid" role="alert" class="text-sm">⚠ {{ invalid }}</p>

        <div class="flex items-center gap-2">
            <button type="submit" class="rounded-lg bg-accent px-4 py-2 font-semibold text-white disabled:opacity-60" :disabled="busy">
                บันทึก
            </button>
            <button type="button" class="rounded-lg border border-line px-4 py-2" @click="emit('cancel')">ยกเลิก</button>
            <button type="button" class="ml-auto rounded-lg border border-line px-4 py-2 disabled:opacity-60" :disabled="busy" @click="emit('remove')">
                ลบ
            </button>
        </div>
    </form>
</template>
