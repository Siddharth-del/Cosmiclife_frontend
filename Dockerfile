FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Leave VITE_API_BASE_URL empty so the app calls same-origin /api (proxied by nginx below).
ARG VITE_INTL_HOSTS=""
ENV VITE_INTL_HOSTS=$VITE_INTL_HOSTS
RUN npm run build

FROM nginx:1.27-alpine
# API_UPSTREAM example: https://your-backend.example.com
ENV API_UPSTREAM=http://localhost:8080
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
EXPOSE 80
