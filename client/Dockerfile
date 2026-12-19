FROM node:24-alpine AS dev
WORKDIR /app
COPY package*.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci -w client
COPY client/ client/
ENV API_PROXY=http://server:5050
WORKDIR /app/client
CMD ["node","../node_modules/vite/bin/vite.js","--host","0.0.0.0"]

FROM dev AS build
ARG VITE_SITE_URL=""
ENV VITE_SITE_URL=$VITE_SITE_URL
RUN npm run build

FROM nginx:alpine AS production
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/client/dist /usr/share/nginx/html
EXPOSE 80
