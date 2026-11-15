FROM node:22-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache openssl

COPY package.json ./
COPY prisma ./prisma/

RUN npm install --include=dev

# Generate Prisma Client (pinned to matching 5.14.0 version)
RUN npx prisma@5.14.0 generate --schema=prisma/schema.prisma

COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

RUN apk add --no-cache openssl

ENV NODE_ENV=production
ENV PORT=5000

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/data ./data

EXPOSE 5000

CMD ["node", "dist/server.js"]

