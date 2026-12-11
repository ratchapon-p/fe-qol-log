import { createRouter, createWebHistory } from "vue-router";
import CaloriesPage from "./pages/CaloriesPage.vue";
import EntriesPage from "./pages/EntriesPage.vue";
import LoginPage from "./pages/LoginPage.vue";
import SummaryPage from "./pages/SummaryPage.vue";
import { loadMe } from "./session";

export const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: "/", name: "summary", component: SummaryPage, meta: { requiresAuth: true } },
        { path: "/entries", name: "entries", component: EntriesPage, meta: { requiresAuth: true } },
        { path: "/calories", name: "calories", component: CaloriesPage, meta: { requiresAuth: true } },
        // ลิงก์จากบอทคือ /login#token=...
        { path: "/login", name: "login", component: LoginPage },
        { path: "/:pathMatch(.*)*", redirect: "/" },
    ],
});

router.beforeEach(async (to) => {
    if (!to.meta.requiresAuth) return true;
    try {
        return (await loadMe()) ? true : { name: "login" };
    } catch {
        // server มีปัญหา: ให้เข้าหน้าได้ หน้านั้นแสดงข้อความและปุ่มลองใหม่เอง (ข้อมูลยังถูกกันด้วย 401 ของ API)
        return true;
    }
});
