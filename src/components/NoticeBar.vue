<script setup lang="ts">
import type { INotice } from "../composables/useMonthList";

defineProps<{ notice: INotice; busy: boolean }>();
defineEmits<{ undo: [id: string]; close: [] }>();
</script>

<template>
    <div role="status" class="fixed inset-x-0 bottom-0 px-4 pb-4">
        <div class="mx-auto flex max-w-xl items-center gap-3 rounded-xl border border-line bg-surface p-3 shadow-lg">
            <p class="min-w-0 flex-1 truncate">{{ notice.text }}</p>
            <button v-if="notice.undoId" type="button" class="font-semibold text-accent" :disabled="busy" @click="$emit('undo', notice.undoId)">
                เลิกลบ
            </button>
            <button type="button" class="text-muted" aria-label="ปิดข้อความ" @click="$emit('close')">✕</button>
        </div>
    </div>
</template>
