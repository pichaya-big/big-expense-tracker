# syntax=docker/dockerfile:1

FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# เวอร์ชัน (ชื่อ tag) ที่แสดงในหน้าเว็บ ฝังตอน build โดย CI ส่งผ่าน --build-arg
ARG NEXT_PUBLIC_APP_VERSION=dev
ENV NEXT_PUBLIC_APP_VERSION=$NEXT_PUBLIC_APP_VERSION
RUN npm run build

FROM node:24-alpine AS runner
ENV NODE_ENV=production
# ตอนรันใช้แค่ node ไม่ต้องใช้ npm/yarn จึงลบออกเพื่อลดช่องโหว่ใน dependency ที่แถมมากับ image
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
    /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
WORKDIR /app
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
# .next เป็นของ user node เพื่อให้ next start เขียน cache ได้ตอนรัน
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build /app/public ./public
# ไม่รันเป็น root
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start", "-H", "0.0.0.0", "-p", "3000"]
