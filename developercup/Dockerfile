FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

# Проверяем, что нативный модуль SQLite загружается в этом образе.
# Alpine использует musl; бинарник, собранный под glibc (например,
# скопированный из node_modules хоста), упадёт здесь, а не в проде.
RUN node -e "const Database = require('better-sqlite3'); const db = new Database(':memory:'); db.prepare('SELECT 1').get(); db.close();"
ENV UV_USE_IO_URING=0
ENV NEXT_TELEMETRY_DISABLED=1
RUN yarn run build

FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production

# В standalone режиме Next.js создает минимальную структуру в .next/standalone
# Копируем standalone структуру
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
# Seed-файлы нужны для первичного наполнения БД, если volume с data пуст
COPY --from=builder /app/data/*.json ./data/

# Создаем папки для данных и загрузок (они будут перезаписаны volumes, но это гарантирует их существование)
# и проверяем, что better-sqlite3 из standalone-сборки действительно загружается.
RUN mkdir -p /app/public/uploads && \
    mkdir -p /app/data && \
    node -e "const Database = require('better-sqlite3'); const db = new Database(':memory:'); db.prepare('SELECT 1').get(); db.close();"

EXPOSE 3000

# В standalone режиме запускаем сервер напрямую
CMD ["node", "server.js"]
