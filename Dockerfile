# อิมเมจหน้าเว็บ: build ด้วย Vite แล้วเสิร์ฟด้วย Caddy (ตั้งค่า Caddy อยู่ที่ be-qol-log/deploy/Caddyfile)
# ขั้น build รันบนสถาปัตยกรรมของเครื่องที่สั่ง ผลคือไฟล์ static ที่ใช้ได้ทุกสถาปัตยกรรม
FROM --platform=$BUILDPLATFORM node:26.12.1-alpine AS build

RUN npm install -g --force yarn@1.22.22

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn build

FROM caddy:2-alpine

COPY --from=build /app/dist /srv
