FROM node:22-alpine AS build
WORKDIR /app
COPY Frontend/package*.json ./
RUN npm ci
COPY Frontend/ ./
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
ENV API_ORIGIN=http://api:8080
ENV NGINX_ENVSUBST_FILTER=^API_ORIGIN$
COPY Frontend/nginx.conf /etc/nginx/templates/default.conf.template
EXPOSE 8080
