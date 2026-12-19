# Stage 1: Install dependencies and build frontend + backend
FROM node:22-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.server.json vite.config.ts tailwind.config.ts postcss.config.js index.html ./
COPY src ./src
COPY server ./server

RUN npm run build

# Stage 2: Production runtime with only production dependencies
FROM node:22-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server/dist ./server/dist

USER node

EXPOSE 8080

CMD ["node", "server/dist/index.js"]
