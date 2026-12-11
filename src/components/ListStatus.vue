<script setup lang="ts">
defineProps<{ failure: string; ready: boolean; empty: boolean; emptyText: string }>();
defineEmits<{ retry: [] }>();
</script>

<template>
    <div v-if="failure" role="alert" class="mt-4 rounded-xl border border-line bg-surface p-3 text-center">
        <p>{{ failure }}</p>
        <button type="button" class="mt-2 rounded-lg border border-line px-4 py-2" @click="$emit('retry')">ลองใหม่</button>
    </div>
    <p v-if="!ready && !failure" class="mt-6 text-center text-muted">กำลังโหลด…</p>
    <p v-else-if="ready && empty" class="mt-6 text-center text-muted">{{ emptyText }}</p>
</template>
