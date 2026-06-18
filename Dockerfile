# ---- Dev Stage ----
FROM node:20-slim AS dev

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ENV VITE_API_BASE=http://localhost:3001

CMD ["sh", "-c", "node server/api.js & npx vite --host 0.0.0.0"]

# ---- Build Stage ----
FROM node:20-slim AS build

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json vite.config.ts index.html ./
COPY public/ public/
COPY src/ src/

ENV VITE_BASE=/
ENV VITE_API_BASE=
RUN npx vite build

# ---- Production Stage ----
FROM node:20-slim AS production

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server/ server/
COPY scripts/ scripts/
COPY --from=build /app/dist dist/

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["node", "server/api.js"]
