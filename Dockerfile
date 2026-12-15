FROM node:22-slim AS frontend
WORKDIR /app/frontend/frontend
COPY frontend/frontend/package.json frontend/frontend/package-lock.json ./
RUN npm ci
COPY frontend/frontend/ ./
RUN npm run build && npm run build:ssr

FROM node:22-slim AS app
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci
COPY backend/ ./
RUN npx prisma generate --config prisma7.config.ts
COPY --from=frontend /app/backend/ssr ./ssr
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["node", "index.js"]

FROM nginx:stable-alpine AS web
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend /app/frontend/frontend/dist /usr/share/nginx/html