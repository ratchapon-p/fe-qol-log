<script setup lang="ts">
import { ref } from "vue";
import { useRoute } from "vue-router";
import { errorText } from "../api";
import { useAuthRedirect } from "../composables/useAuthRedirect";
import { logout } from "../session";

const route = useRoute();
const { goToLogin, expired } = useAuthRedirect();
const failure = ref("");

const signOut = async () => {
    try {
        await logout();
        await goToLogin();
    } catch (error) {
        if (!(await expired(error))) failure.value = errorText(error);
    }
};

const TABS = [
    { name: "summary", label: "สรุป" },
    { name: "entries", label: "รายการ" },
    { name: "calories", label: "แคลอรี่" },
];
</script>

<template>
    <header class="flex items-center justify-between">
        <h1 class="text-lg font-semibold">QOL Log</h1>
        <button type="button" class="rounded-md px-2 py-1 text-sm text-muted underline" @click="signOut">ออกจากระบบ</button>
    </header>
    <p v-if="failure" role="alert" class="mt-2 text-sm">{{ failure }}</p>

    <nav class="mt-3 grid grid-cols-3 gap-1 rounded-lg border border-line bg-surface p-1" aria-label="หน้า">
        <RouterLink
            v-for="tab in TABS"
            :key="tab.name"
            :to="{ name: tab.name, query: route.query }"
            class="rounded-md py-2 text-center text-sm font-semibold"
            :class="route.name === tab.name ? 'bg-accent text-white' : 'text-muted'"
            :aria-current="route.name === tab.name ? 'page' : undefined"
        >
            {{ tab.label }}
        </RouterLink>
    </nav>
</template>
