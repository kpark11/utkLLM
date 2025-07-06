# Multi-stage Dockerfile for frontend
FROM node:18-alpine as base

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Test stage
FROM base as test
RUN echo "Running frontend tests..."
RUN npm run test -- --coverage --watchAll=false

# Production stage
FROM base as production
EXPOSE 3000
CMD ["npm", "start"]
