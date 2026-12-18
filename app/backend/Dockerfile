# ---------- Stage 1: Builder (smallest official Node image with build tools) ----------
FROM node:26-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts \
    && npm cache clean --force

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src

RUN npm run build \
    && npm prune --omit=dev --ignore-scripts \
    && rm -rf node_modules/.bin node_modules/.cache node_modules/.package-lock.json \
        node_modules/rxjs/src node_modules/rxjs/testing \
        node_modules/rxjs/dist/types node_modules/rxjs/dist/bundles \
        node_modules/zod/src \
        node_modules/swagger-ui-dist/log.*.txt \
    && find dist -type f \( -name '*.d.ts' -o -name '*.map' -o -name '*.tsbuildinfo' \) -exec rm -f {} + \
    && find node_modules -type f \( \
        -name '*.d.ts' -o -name '*.d.mts' -o -name '*.d.cts' \
        -o -name '*.map' -o -name '*.tsbuildinfo' \
        -o -name '*.md' -o -name '*.markdown' \
        -o -name 'CHANGELOG*' -o -name 'HISTORY*' -o -name 'README*' \
        -o -name 'AUTHORS*' -o -name 'CONTRIBUTORS*' \
        -o -name 'CODE_OF_CONDUCT*' -o -name 'SECURITY*' \
        -o -name 'tsconfig*.json' -o -name '.eslintrc*' -o -name '.prettierrc*' \
        -o -name '.npmignore' -o -name '.editorconfig' -o -name '.gitattributes' \
        -o -name '.gitignore' -o -name '.nycrc*' -o -name '.travis.yml' \
    \) -exec rm -f {} + \
    && chmod -R a-w,a+rX /app/package.json /app/node_modules /app/dist

# ---------- Stage 2: Runner (Distroless, no shell/CLI/package manager) ----------
FROM gcr.io/distroless/nodejs26-debian13:nonroot AS runner
WORKDIR /app

ENV NODE_ENV=production \
    HTTP_PORT=8080

# Keep files owned by root (0:0) and read-only so the non-root runtime user
# cannot modify application code or dependencies at runtime.
COPY --from=builder --chown=0:0 /app/package.json ./
COPY --from=builder --chown=0:0 /app/node_modules ./node_modules
COPY --from=builder --chown=0:0 /app/dist ./dist

EXPOSE 8080
USER 65532:65532

# Distroless Node.js sets ENTRYPOINT ["/nodejs/bin/node"]
CMD ["dist/main.js"]
