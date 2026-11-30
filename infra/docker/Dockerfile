FROM node:26.12.1-bookworm-slim AS build
WORKDIR /workspace
ENV NEXT_TELEMETRY_DISABLED=1 CONTAINER_BUILD=1
RUN npm install --global pnpm@12.15.0 --ignore-scripts
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY LICENSE THIRD_PARTY_NOTICES.md README.md .dockerignore .gitignore ./
COPY app/package.json ./app/package.json
RUN pnpm install --frozen-lockfile
COPY app ./app
COPY infra/aws/harness/config/tools.json ./infra/aws/harness/config/tools.json
COPY infra/docker/Dockerfile ./infra/docker/Dockerfile
# Archive the source of this exact image before generating build output.
# Only allowlisted Docker context files are present; private runtime env is absent.
RUN tar --exclude='*/node_modules' --exclude='*/.next' --exclude='*.tsbuildinfo' \
      --exclude='app/public/source' -czf /tmp/mobywatelai-source.tar.gz \
      LICENSE THIRD_PARTY_NOTICES.md README.md .dockerignore .gitignore \
      package.json pnpm-lock.yaml pnpm-workspace.yaml app \
      infra/docker/Dockerfile infra/aws/harness/config/tools.json \
    && mkdir -p app/public/source \
    && cp /tmp/mobywatelai-source.tar.gz app/public/source/mobywatelai-source.tar.gz \
    && pnpm build

FROM node:26.12.1-bookworm-slim AS runtime
WORKDIR /workspace
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /workspace/app/.next/standalone ./
COPY --from=build --chown=node:node /workspace/app/.next/static ./app/.next/static
COPY --from=build --chown=node:node /workspace/app/public ./app/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["node", "app/server.js"]
