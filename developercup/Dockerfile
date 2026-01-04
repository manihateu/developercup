FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

RUN yarn run build

FROM node:22-alpine

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public

# Создаем папку uploads, если её нет (она будет перезаписана volume, но это гарантирует её существование)
RUN mkdir -p /app/public/uploads

EXPOSE 3000

CMD ["yarn", "run", "start"]