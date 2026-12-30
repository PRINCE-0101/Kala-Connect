FROM node:24-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production PORT=10000

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --include=dev

COPY . .
RUN npm run build \
    && npm prune --omit=dev \
    && mkdir -p server/data \
    && chown -R node:node /app

USER node
EXPOSE 10000
CMD ["npm", "start"]
