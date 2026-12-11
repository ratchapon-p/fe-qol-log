<script setup lang="ts">
import { useMonth } from "../composables/useMonth";
import { monthLabel } from "../lib/month";

const { month, thisMonth, go } = useMonth();
</script>

<template>
    <nav class="mt-3 flex items-center justify-between" aria-label="เลือกเดือน">
        <button type="button" class="size-11 rounded-lg border border-line bg-surface" aria-label="เดือนก่อน" @click="go(-1)">‹</button>
        <h2 class="font-semibold" aria-live="polite">{{ monthLabel(month) }}</h2>
        <button
            type="button"
            class="size-11 rounded-lg border border-line bg-surface disabled:opacity-30"
            aria-label="เดือนถัดไป"
            :disabled="month >= thisMonth"
            @click="go(1)"
        >
            ›
        </button>
    </nav>
</template>
