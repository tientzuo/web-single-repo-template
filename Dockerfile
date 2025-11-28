# 1) Install dependencies
FROM node:20-alpine AS deps
WORKDIR /app

# Install OS deps if needed (optional; uncomment if you need sharp, etc.)
# RUN apk add --no-cache libc6-compat

# Copy lockfiles and package.json
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./

# Install dependencies
RUN \
  if [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then npm install -g pnpm && pnpm install --frozen-lockfile; \
  elif [ -f yarn.lock ]; then yarn install --frozen-lockfile; \
  else npm install; \
  fi

# 2) Build the Next.js app
FROM node:20-alpine AS builder
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the app
RUN npm run build

# 3) Runtime image
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Install OpenSSL and SQLite for Prisma
RUN apk add --no-cache openssl sqlite

# Optional: non-root user
RUN addgroup -g 1001 nodejs && adduser -u 1001 -G nodejs -D nextjs

# Copy only what we need at runtime
# Using standalone output (requires output: 'standalone' in next.config.ts)
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Copy Prisma files for migrations
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma

USER nextjs

# Fly will usually route to 8080; Next respects PORT env
ENV PORT=8080
EXPOSE 8080

# Use the standalone server from the build
CMD ["node", "server.js"]
