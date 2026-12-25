# syntax=docker/dockerfile:1

# ───────── narzędzia: Node i Java; LOCAL montuje tu kod z dysku (compose.local.yaml) ─────────
FROM node:26-slim AS tools
RUN mkdir -p /usr/share/man/man1 \
    && apt-get update -q \
    && apt-get install -y -q --no-install-recommends default-jre-headless \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir /app && chown node:node /app
USER node
WORKDIR /app
ENV NG_CLI_ANALYTICS=false

# ───────── zależności: npm i openapi-generator (klient API) ─────────
FROM tools AS deps
COPY --chown=node:node package.json package-lock.json openapitools.json ./
RUN npm ci && npx openapi-generator-cli version

# ───────── DEV: ng serve (compose.dev.yaml) ─────────
FROM deps AS dev
COPY --chown=node:node . .
EXPOSE 4200
CMD ["npm", "start", "--", "--host", "0.0.0.0", "--proxy-config", "proxy.docker.json"]

# ───────── PROD: statyczny build w nginx (TEST i PROD) ─────────
FROM deps AS build
COPY --chown=node:node . .
RUN npm run build

FROM nginx:alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/hiccup-frontend/browser /usr/share/nginx/html
EXPOSE 80
