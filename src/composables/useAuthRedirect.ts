import { useRouter } from "vue-router";
import { ApiError } from "../api";
import { me } from "../session";

export const useAuthRedirect = () => {
    const router = useRouter();
    const goToLogin = async () => {
        me.value = null;
        await router.replace({ name: "login" });
    };
    // true = session หมดอายุและพาไปหน้า login แล้ว
    const expired = async (error: unknown): Promise<boolean> => {
        if (!(error instanceof ApiError && error.status === 401)) return false;
        await goToLogin();
        return true;
    };
    return { goToLogin, expired };
};
