<script setup lang="ts">
import { reactive, ref } from "vue";
import { buildMealPatch, formatKcal, toMealForm } from "../lib/meal";
import type { IMeal, IMealPatch } from "../types";

const props = defineProps<{ meal: IMeal; timezone: string; busy: boolean }>();
const emit = defineEmits<{ save: [patch: IMealPatch]; cancel: []; remove: [] }>();

const form = reactive(toMealForm(props.meal, props.timezone));
const invalid = ref("");

const submit = () => {
    const result = buildMealPatch(props.meal, form, props.timezone);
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
        <p v-if="meal.source === 'ai'" class="text-sm text-muted">ค่าจาก AI เป็นการประมาณ ตรวจก่อนยืนยัน</p>

        <label v-if="meal.items.length === 1" class="block">
            <span class="text-sm text-muted">ชื่ออาหาร</span>
            <input v-model="form.name" class="field" maxlength="200" />
        </label>
        <ul v-else class="text-sm">
            <li v-for="(item, i) in meal.items" :key="i" class="flex justify-between gap-3">
                <span>{{ item.name }}<span v-if="item.portion" class="text-muted"> · {{ item.portion }}</span></span>
                <span class="shrink-0 tabular-nums text-muted">{{ formatKcal(item.kcal) }}</span>
            </li>
        </ul>

        <div class="grid grid-cols-2 gap-3">
            <label class="block">
                <span class="text-sm text-muted">{{ meal.items.length === 1 ? "แคลอรี่" : "แคลอรี่รวม" }}</span>
                <input v-model="form.kcal" class="field" inputmode="numeric" />
            </label>
            <label class="block">
                <span class="text-sm text-muted">วันที่</span>
                <input v-model="form.date" class="field" type="date" />
            </label>
        </div>

        <p v-if="invalid" role="alert" class="text-sm">⚠ {{ invalid }}</p>

        <div class="flex items-center gap-2">
            <button type="submit" class="rounded-lg bg-accent px-4 py-2 font-semibold text-white disabled:opacity-60" :disabled="busy">
                {{ meal.status === "draft" ? "ยืนยัน" : "บันทึก" }}
            </button>
            <button type="button" class="rounded-lg border border-line px-4 py-2" @click="emit('cancel')">ยกเลิก</button>
            <button type="button" class="ml-auto rounded-lg border border-line px-4 py-2 disabled:opacity-60" :disabled="busy" @click="emit('remove')">
                ลบ
            </button>
        </div>
    </form>
</template>
