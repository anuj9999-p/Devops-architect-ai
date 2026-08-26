# ---- Frontend Dockerfile: DevOps Architect AI Web ----

# Stage 1: build the static Vite bundle
FROM node:20-alpine AS build
WORKDIR /app

# Build-time envs (Vite inlines these at build time, so they must be
# passed as --build-arg when building the image, see README)
ARG VITE_CLERK_PUBLISHABLE_KEY
ARG VITE_API_URL
ENV VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: serve with nginx
FROM nginx:1.31-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
