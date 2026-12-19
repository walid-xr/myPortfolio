FROM node:24-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci --omit=dev -w server
COPY --chown=node:node server/ server/
USER node
EXPOSE 5050

FROM base AS dev
CMD ["node","--watch","server/server.js"]

FROM base AS production
ENV NODE_ENV=production
CMD ["node","server/server.js"]
