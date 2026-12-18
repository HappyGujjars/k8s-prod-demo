# ---------- Stage 1: Builder (Node 26 Active LTS on Alpine) ----------
FROM node:26-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts \
    && npm cache clean --force

COPY index.html tsconfig.json vite.config.ts ./
COPY public ./public
COPY src ./src
COPY nginx.conf /tmp/default.conf

RUN npm run build \
    && find /app/dist -type f \( -name '*.map' -o -name '.DS_Store' \) -exec rm -f {} + \
    && chmod -R a-w,a+rX /app/dist \
    && chmod 0444 /tmp/default.conf

# ---------- Stage 2: Runner (Distroless Nginx, no shell/CLI/package manager) ----------
FROM cgr.dev/chainguard/nginx:latest AS runner

# Keep config and static assets owned by root (0:0) and read-only so the
# non-root runtime user (65532:65532) cannot modify served files at runtime.
COPY --from=builder --chown=0:0 /tmp/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=0:0 /app/dist /usr/share/nginx/html

EXPOSE 8080
USER 65532:65532

# Inherits ENTRYPOINT ["/usr/sbin/nginx"] and CMD from cgr.dev/chainguard/nginx
