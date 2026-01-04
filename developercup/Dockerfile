FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

RUN yarn run build

FROM node:22-alpine

WORKDIR /app

# В standalone режиме Next.js создает минимальную структуру в .next/standalone
# Копируем standalone структуру
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Создаем папки для данных и загрузок (они будут перезаписаны volumes, но это гарантирует их существование)
RUN mkdir -p /app/public/uploads && \
    mkdir -p /app/data

EXPOSE 3000

# В standalone режиме запускаем сервер напрямую
CMD ["node", "server.js"]