import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

// เบราว์เซอร์ต้องเห็น frontend กับ API เป็น origin เดียวกัน (cookie และการตรวจ Origin ของ backend) จึง proxy ผ่าน dev server
const target = process.env.API_PROXY_TARGET ?? "http://localhost:8080";
const proxy = { "/api": target, "/auth": target };

export default defineConfig({
    plugins: [vue(), tailwindcss()],
    // strictPort: ต้องตรงกับ WEB_BASE_URL ของ backend ถ้า port ไม่ว่างให้ล้มดีกว่าเลื่อนไป port อื่นเงียบๆ
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 5173, strictPort: true, proxy },
});
