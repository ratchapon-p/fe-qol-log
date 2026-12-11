<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ApiError, errorText } from "../api";
import { parseLoginToken } from "../lib/loginLink";
import { loadMe, login } from "../session";

const route = useRoute();
const router = useRouter();

const token = ref<string | null>(null);
const busy = ref(false);
const message = ref("");

// เก็บโทเคนไว้ในหน่วยความจำแล้วลบออกจาก URL ทันที ไม่ให้ค้างในประวัติเบราว์เซอร์
// ใช้ watch เพราะวางลิงก์ใหม่ในแท็บเดิมจะไม่สร้างหน้านี้ใหม่
watch(
    () => route.hash,
    async (hash) => {
        const found = parseLoginToken(hash);
        if (found) {
            token.value = found;
            message.value = "";
            await router.replace({ name: "login" });
        } else if (!token.value && (await loadMe().catch(() => null))) {
            await router.replace({ name: "summary" });
        }
    },
    { immediate: true },
);

const submit = async () => {
    if (!token.value) return;
    busy.value = true;
    message.value = "";
    try {
        await login(token.value);
        await router.replace({ name: "summary" });
    } catch (error) {
        if (error instanceof ApiError && error.code === "INVALID_LOGIN_TOKEN") {
            token.value = null;
            message.value = "ลิงก์หมดอายุหรือถูกใช้ไปแล้ว";
        } else {
            message.value = errorText(error);
        }
    } finally {
        busy.value = false;
    }
};
</script>

<template>
    <section class="mx-auto mt-16 max-w-xs text-center">
        <h1 class="text-2xl font-semibold">QOL Log</h1>
        <p v-if="message" role="alert" class="mt-4">{{ message }}</p>

        <button
            v-if="token"
            type="button"
            class="mt-6 w-full rounded-lg bg-accent px-4 py-3 font-semibold text-white disabled:opacity-60"
            :disabled="busy"
            @click="submit"
        >
            {{ busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ" }}
        </button>
        <p v-else class="mt-4 text-muted">พิมพ์ <code class="font-mono text-ink">/login</code> ในบอท Telegram แล้วเปิดลิงก์ที่ได้</p>
    </section>
</template>
