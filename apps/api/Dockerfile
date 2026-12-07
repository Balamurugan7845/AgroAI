FROM node:22-alpine AS base
RUN apk add --no-cache openssl && corepack enable

FROM base AS builder
WORKDIR /app

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json tsconfig.base.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/types/package.json ./packages/types/
COPY packages/utils/package.json ./packages/utils/
COPY packages/validation/package.json ./packages/validation/
COPY packages/config/package.json ./packages/config/
COPY prisma ./prisma/

RUN pnpm install --frozen-lockfile --filter @agroai/api...

COPY packages ./packages
COPY apps/api ./apps/api

RUN pnpm --filter @agroai/types build && pnpm --filter @agroai/utils build && pnpm --filter @agroai/validation build
RUN pnpm --filter @agroai/api run prisma:generate
RUN pnpm --filter @agroai/api build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY --from=builder /app/package.json ./
COPY --from=builder /app/pnpm-workspace.yaml ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/data ./apps/api/data

EXPOSE 5000

CMD ["node", "apps/api/dist/server.js"]
