# CLAUDE.md

Frontend ของ QOL Log: Vue 3 (`<script setup>`) + TypeScript + Vite + Tailwind 4 + Vue Router ใช้ **yarn** ไม่ใช้ npm
สัญญากับ backend อยู่ที่ `../be-qol-log/docs/frontend.md` และ Postman collection ของฝั่งนั้น

- ก่อนบอกว่างานเสร็จ: `yarn test` และ `yarn build`
- เรียก API ผ่าน `src/api.ts` ด้วย path เดียวกับหน้าเว็บเท่านั้น (`/api/v1/...`, `/auth/...`) ห้ามใส่ API key หรือ URL ของ backend ในโค้ด
- เงินเป็นจำนวนเต็มหน่วยย่อย (`amountMinor`) เวลาเป็น UTC แสดงตาม `timezone` จาก `/me`
- ออกแบบสำหรับจอมือถือก่อน รองรับ light/dark ผ่านตัวแปรสีใน `src/style.css`
- ข้อความบนหน้าเว็บเป็นภาษาไทย
