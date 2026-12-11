# fe-qol-log

หน้าเว็บของ QOL Log (Vue 3 + TypeScript + Vite + Tailwind) คู่กับ backend ที่ `../be-qol-log`

## เริ่มใช้

```bash
yarn install
yarn dev        # http://localhost:5173 (proxy /api และ /auth ไป http://localhost:8080)
```

ใน `.env` ของ backend ตั้ง `WEB_BASE_URL=http://localhost:5173` แล้ว restart จากนั้นพิมพ์ `/login` ในบอท Telegram และเปิดลิงก์บนเครื่องเดียวกัน

backend อยู่ที่อื่น: `API_PROXY_TARGET=http://localhost:9000 yarn dev`

## คำสั่ง

```bash
yarn test       # unit test (vitest)
yarn build      # ตรวจ type แล้ว build ลง dist/
```

## Deploy

`Dockerfile` build หน้าเว็บแล้วใส่ในอิมเมจ Caddy build และ push ด้วย `be-qol-log/deploy/push.sh` แล้วรันผ่าน `docker-compose.prod.yml` ของ `be-qol-log` (ดู `be-qol-log/docs/deploy.md`) ตั้งค่า HTTPS/proxy อยู่ที่ `be-qol-log/deploy/Caddyfile`
