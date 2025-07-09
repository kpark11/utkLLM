# Multi-stage Dockerfile for frontend
FROM node:18-alpine AS base

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# production environment variables
ENV REACT_APP_BACKEND_URL=https://m1.viridian.ise.utk.edu

# Copy source code
COPY . .

# Test stage
FROM base AS test
RUN echo "Running frontend tests..."
RUN npm run test -- --coverage --watchAll=false

# Build stage
FROM base AS build
RUN npm run build

# Production stage
FROM nginx:alpine AS production
COPY --from=build /app/build /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
