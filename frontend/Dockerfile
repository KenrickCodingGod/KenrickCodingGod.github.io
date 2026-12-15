
# Stap 1: React bouwen
FROM node:22-alpine AS build

WORKDIR /app

COPY frontend/package*.json ./

RUN npm ci

COPY frontend/ ./

RUN npm run build

# Stap 2: React aanbieden via Nginx
FROM nginx:stable-alpine

COPY frontend/nginx/default.conf.template /etc/nginx/templates/default.conf.template

COPY --from=build /app/dist /usr/share/nginx/html

ENV NGINX_ENVSUBST_FILTER=API_UPSTREAM

EXPOSE 80
