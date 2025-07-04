# Complete Guide to Docker Commands

Docker is a containerization platform that allows developers to package applications and their dependencies into lightweight, portable containers. This guide covers essential Docker commands with practical examples and real-world scenarios.

## Table of Contents
1. [What is Docker?](#what-is-docker)
2. [Installation](#installation)
3. [Basic Docker Concepts](#basic-docker-concepts)
4. [Container Management](#container-management)
5. [Image Management](#image-management)
6. [Dockerfile Creation](#dockerfile-creation)
7. [Docker Networks](#docker-networks)
8. [Docker Volumes](#docker-volumes)
9. [Docker Compose](#docker-compose)
10. [Registry Operations](#registry-operations)
11. [Monitoring and Debugging](#monitoring-and-debugging)
12. [Best Practices](#best-practices)
13. [Real-World Examples](#real-world-examples)

---

## What is Docker?

Docker is a containerization platform that uses OS-level virtualization to deliver software in packages called containers. Containers are isolated from one another and bundle their own software, libraries, and configuration files.

### Key Benefits:
- **Consistency:** "Works on my machine" problem solved
- **Isolation:** Applications run in isolated environments
- **Portability:** Run anywhere Docker is installed
- **Efficiency:** Lightweight compared to virtual machines
- **Scalability:** Easy to scale applications up or down

### Docker vs Virtual Machines:
```
Virtual Machines:           Docker Containers:
┌─────────────────────┐    ┌─────────────────────┐
│       App A         │    │       App A         │
├─────────────────────┤    ├─────────────────────┤
│     Guest OS        │    │     Container       │
├─────────────────────┤    ├─────────────────────┤
│    Hypervisor       │    │   Docker Engine     │
├─────────────────────┤    ├─────────────────────┤
│      Host OS        │    │      Host OS        │
└─────────────────────┘    └─────────────────────┘
```

---

## Installation

### Installing Docker Desktop

**Windows:**
1. Download Docker Desktop from [docker.com](https://www.docker.com/products/docker-desktop)
2. Run the installer and follow instructions
3. Enable WSL 2 backend if prompted
4. Restart your computer

**macOS:**
1. Download Docker Desktop for Mac
2. Drag Docker.app to Applications folder
3. Launch Docker from Applications

**Linux (Ubuntu/Debian):**
```bash
# Update package index
sudo apt update

# Install required packages
sudo apt install apt-transport-https ca-certificates curl gnupg lsb-release

# Add Docker's official GPG key
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Add Docker repository
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io

# Add user to docker group (optional)
sudo usermod -aG docker $USER
```

### Verify Installation
```bash
# Check Docker version
docker --version

# Test Docker installation
docker run hello-world
```

---

## Basic Docker Concepts

### Core Components:

**Image:** A read-only template used to create containers
- Contains application code, libraries, dependencies
- Built from Dockerfile instructions
- Stored in registries (Docker Hub, ECR, etc.)

**Container:** A running instance of an image
- Isolated process with its own filesystem
- Can be started, stopped, moved, and deleted
- Shares OS kernel with host

**Dockerfile:** Text file with instructions to build an image
- Defines base image, dependencies, and commands
- Each instruction creates a new layer

**Registry:** Storage and distribution system for images
- Docker Hub is the default public registry
- Can host private registries

---

## Container Management

### 1. Running Containers

#### `docker run` - Create and start a container

```bash
# Basic syntax
docker run [OPTIONS] IMAGE [COMMAND] [ARG...]

# Run simple container
docker run hello-world

# Run interactive container
docker run -it ubuntu bash

# Run container in background (detached)
docker run -d nginx

# Run with custom name
docker run --name my-nginx -d nginx

# Run with port mapping
docker run -p 8080:80 -d nginx

# Run with environment variables
docker run -e MYSQL_ROOT_PASSWORD=mypassword -d mysql:8.0

# Run with volume mounting
docker run -v /host/path:/container/path -d nginx
```

#### Common Options:
```bash
-d, --detach        # Run in background
-i, --interactive   # Keep STDIN open
-t, --tty          # Allocate pseudo-TTY
-p, --publish      # Publish ports (host:container)
-e, --env          # Set environment variables
-v, --volume       # Mount volumes
--name             # Assign name to container
--rm               # Remove container when it exits
--restart          # Restart policy (no, on-failure, always, unless-stopped)
```

#### Practical Examples:

```bash
# Run web server with port mapping
docker run -d --name web-server -p 8080:80 nginx

# Run database with environment variables
docker run -d --name mysql-db \
  -e MYSQL_ROOT_PASSWORD=secret \
  -e MYSQL_DATABASE=myapp \
  -p 3306:3306 \
  mysql:8.0

# Run temporary container that removes itself
docker run --rm -it python:3.9 python

# Run with working directory
docker run -w /app -v $(pwd):/app node:16 npm install
```

### 2. Container Lifecycle Management

#### `docker ps` - List containers

```bash
# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# List container IDs only
docker ps -q

# List with specific format
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

#### `docker start/stop/restart` - Control container state

```bash
# Start stopped container
docker start container_name

# Stop running container
docker stop container_name

# Restart container
docker restart container_name

# Kill container (force stop)
docker kill container_name

# Pause/unpause container
docker pause container_name
docker unpause container_name
```

#### `docker exec` - Execute commands in running container

```bash
# Execute interactive bash session
docker exec -it container_name bash

# Execute single command
docker exec container_name ls -la

# Execute as specific user
docker exec -u root -it container_name bash

# Execute with environment variables
docker exec -e MY_VAR=value container_name env
```

#### `docker logs` - View container logs

```bash
# View logs
docker logs container_name

# Follow logs (like tail -f)
docker logs -f container_name

# Show last N lines
docker logs --tail 50 container_name

# Show logs with timestamps
docker logs -t container_name

# Show logs since specific time
docker logs --since 2024-01-01T12:00:00 container_name
```

### 3. Container Information and Inspection

#### `docker inspect` - Detailed container information

```bash
# Inspect container
docker inspect container_name

# Get specific information
docker inspect --format='{{.NetworkSettings.IPAddress}}' container_name

# Get multiple containers info
docker inspect container1 container2
```

#### `docker stats` - Resource usage statistics

```bash
# Show real-time stats for all containers
docker stats

# Show stats for specific containers
docker stats container1 container2

# Show stats once (no streaming)
docker stats --no-stream
```

### 4. Container Cleanup

#### `docker rm` - Remove containers

```bash
# Remove stopped container
docker rm container_name

# Remove running container (force)
docker rm -f container_name

# Remove multiple containers
docker rm container1 container2

# Remove all stopped containers
docker container prune

# Remove container after it stops
docker run --rm -it ubuntu bash
```

---

## Image Management

### 1. Working with Images

#### `docker images` - List images

```bash
# List all images
docker images

# List images with specific repository
docker images nginx

# List image IDs only
docker images -q

# Show intermediate images
docker images -a
```

#### `docker pull` - Download images

```bash
# Pull latest tag
docker pull nginx

# Pull specific tag
docker pull nginx:1.21

# Pull from specific registry
docker pull gcr.io/project/image:tag

# Pull all tags of an image
docker pull -a nginx
```

#### `docker push` - Upload images

```bash
# Push to Docker Hub
docker push username/image:tag

# Push to private registry
docker push registry.company.com/image:tag
```

### 2. Building Images

#### `docker build` - Build image from Dockerfile

```bash
# Build from current directory
docker build .

# Build with tag
docker build -t myapp:1.0 .

# Build with multiple tags
docker build -t myapp:1.0 -t myapp:latest .

# Build from specific Dockerfile
docker build -f Dockerfile.prod .

# Build with build arguments
docker build --build-arg VERSION=1.0 -t myapp .

# Build without cache
docker build --no-cache -t myapp .
```

#### `docker tag` - Tag images

```bash
# Tag image with new name
docker tag myapp:1.0 myapp:latest

# Tag for registry
docker tag myapp:1.0 registry.company.com/myapp:1.0
```

### 3. Image Information

#### `docker history` - Show image layers

```bash
# Show image build history
docker history nginx

# Show history without truncation
docker history --no-trunc nginx
```

#### `docker inspect` - Detailed image information

```bash
# Inspect image
docker inspect nginx:latest

# Get specific information
docker inspect --format='{{.Config.Env}}' nginx
```

### 4. Image Cleanup

#### `docker rmi` - Remove images

```bash
# Remove image
docker rmi image_name

# Remove image by ID
docker rmi abc123

# Force remove image
docker rmi -f image_name

# Remove unused images
docker image prune

# Remove all unused images (including tagged)
docker image prune -a
```

---

## Dockerfile Creation

### Basic Dockerfile Structure

```dockerfile
# Use official base image
FROM node:16-alpine

# Set metadata
LABEL maintainer="your-email@example.com"
LABEL description="My Node.js application"

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Change ownership
RUN chown -R nextjs:nodejs /app
USER nextjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Default command
CMD ["npm", "start"]
```

### Common Dockerfile Instructions

#### `FROM` - Base image
```dockerfile
# Official image
FROM ubuntu:20.04

# Multi-stage build
FROM node:16 AS builder
FROM nginx:alpine AS production
```

#### `RUN` - Execute commands
```dockerfile
# Single command
RUN apt-get update

# Multiple commands (preferred)
RUN apt-get update && \
    apt-get install -y curl && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*
```

#### `COPY` vs `ADD` - Copy files
```dockerfile
# COPY (preferred for simple file copying)
COPY src/ /app/src/
COPY package.json /app/

# ADD (can extract archives and download URLs)
ADD https://example.com/file.tar.gz /tmp/
ADD archive.tar.gz /app/
```

#### `ENV` - Environment variables
```dockerfile
ENV NODE_ENV=production
ENV PORT=3000
ENV DATABASE_URL=postgres://user:pass@db:5432/mydb
```

#### `ARG` - Build arguments
```dockerfile
ARG VERSION=latest
ARG BUILD_DATE
FROM node:${VERSION}
LABEL build-date=${BUILD_DATE}
```

#### `EXPOSE` - Document ports
```dockerfile
EXPOSE 80
EXPOSE 443
EXPOSE 3000/tcp
EXPOSE 53/udp
```

#### `VOLUME` - Mount points
```dockerfile
VOLUME ["/data"]
VOLUME ["/var/log", "/var/db"]
```

#### `CMD` vs `ENTRYPOINT` - Container startup
```dockerfile
# CMD (can be overridden)
CMD ["nginx", "-g", "daemon off;"]

# ENTRYPOINT (always executed)
ENTRYPOINT ["python", "app.py"]

# Combination
ENTRYPOINT ["python", "app.py"]
CMD ["--help"]
```

### Real-World Dockerfile Examples

#### Node.js Application
```dockerfile
FROM node:16-alpine

# Install security updates
RUN apk upgrade --no-cache

# Create app directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Copy app source
COPY --chown=nextjs:nodejs . .

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Start application
CMD ["node", "server.js"]
```

#### Python Flask Application
```dockerfile
FROM python:3.9-slim

# Install system dependencies
RUN apt-get update && \
    apt-get install -y --no-install-recommends gcc && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy requirements first (for better caching)
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create non-root user
RUN useradd --create-home --shell /bin/bash app && \
    chown -R app:app /app

USER app

# Expose port
EXPOSE 5000

# Run application
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
```

#### Multi-stage Build Example
```dockerfile
# Build stage
FROM node:16-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine AS production

# Copy built assets from builder stage
COPY --from=builder /app/build /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

---

## Docker Networks

### Understanding Docker Networks

Docker networking allows containers to communicate with each other and the outside world.

#### Default Network Types:
- **bridge:** Default network for containers
- **host:** Remove network isolation between container and host
- **none:** Disable networking
- **overlay:** Multi-host networking for Swarm services

### 1. Network Management

#### `docker network` - Network operations

```bash
# List networks
docker network ls

# Inspect network
docker network inspect bridge

# Create custom network
docker network create mynetwork

# Create network with custom driver
docker network create --driver bridge mybridge

# Create network with subnet
docker network create --subnet=172.20.0.0/16 mynetwork

# Remove network
docker network rm mynetwork

# Remove unused networks
docker network prune
```

### 2. Container Networking

#### Connecting containers to networks

```bash
# Run container on specific network
docker run -d --name web --network mynetwork nginx

# Connect running container to network
docker network connect mynetwork container_name

# Disconnect container from network
docker network disconnect mynetwork container_name

# Run with custom hostname
docker run -d --name web --hostname webserver nginx
```

#### Container Communication Examples

```bash
# Create custom network
docker network create app-network

# Run database container
docker run -d --name database --network app-network postgres:13

# Run web application that can connect to database by name
docker run -d --name webapp --network app-network \
  -e DATABASE_HOST=database \
  myapp:latest

# Check connectivity
docker exec webapp ping database
```

### 3. Port Publishing

```bash
# Publish single port
docker run -p 8080:80 nginx

# Publish to specific interface
docker run -p 127.0.0.1:8080:80 nginx

# Publish multiple ports
docker run -p 8080:80 -p 8443:443 nginx

# Publish all exposed ports to random host ports
docker run -P nginx

# Publish UDP port
docker run -p 53:53/udp dns-server
```

---

## Docker Volumes

### Understanding Volume Types

1. **Named volumes:** Managed by Docker
2. **Bind mounts:** Mount host directory/file
3. **tmpfs mounts:** Temporary filesystem in memory

### 1. Volume Management

#### `docker volume` - Volume operations

```bash
# List volumes
docker volume ls

# Create volume
docker volume create myvolume

# Inspect volume
docker volume inspect myvolume

# Remove volume
docker volume rm myvolume

# Remove unused volumes
docker volume prune
```

### 2. Using Volumes with Containers

#### Named Volumes
```bash
# Create and use named volume
docker run -d --name database \
  -v db_data:/var/lib/mysql \
  mysql:8.0

# Multiple containers sharing volume
docker run -d --name app1 -v shared_data:/data myapp
docker run -d --name app2 -v shared_data:/data myapp
```

#### Bind Mounts
```bash
# Mount host directory
docker run -d --name web \
  -v /host/path:/container/path \
  nginx

# Mount current directory
docker run -v $(pwd):/app -w /app node:16 npm install

# Read-only mount
docker run -v /host/path:/container/path:ro nginx
```

#### tmpfs Mounts
```bash
# Mount temporary filesystem
docker run -d --name app \
  --tmpfs /tmp:rw,noexec,nosuid,size=100m \
  myapp
```

### 3. Volume Examples

#### Database with Persistent Storage
```bash
# Create volume for database
docker volume create postgres_data

# Run PostgreSQL with persistent storage
docker run -d --name postgres \
  -e POSTGRES_PASSWORD=secret \
  -v postgres_data:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:13

# Data persists even if container is removed
docker rm -f postgres
docker run -d --name postgres2 \
  -e POSTGRES_PASSWORD=secret \
  -v postgres_data:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:13
```

#### Development Environment
```bash
# Mount source code for live reloading
docker run -d --name dev-server \
  -v $(pwd)/src:/app/src \
  -v $(pwd)/package.json:/app/package.json \
  -p 3000:3000 \
  node:16 \
  sh -c "cd /app && npm install && npm start"
```

---

## Docker Compose

Docker Compose is a tool for defining and running multi-container Docker applications using YAML files.

### 1. Installation

Docker Compose comes with Docker Desktop. For Linux:

```bash
# Download Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose

# Make executable
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker-compose --version
```

### 2. Basic docker-compose.yml Structure

```yaml
version: '3.8'

services:
  web:
    build: .
    ports:
      - "8080:80"
    volumes:
      - .:/app
    environment:
      - NODE_ENV=development
    depends_on:
      - database

  database:
    image: postgres:13
    environment:
      POSTGRES_DB: myapp
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:

networks:
  default:
    driver: bridge
```

### 3. Docker Compose Commands

#### `docker-compose up` - Start services

```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# Build images before starting
docker-compose up --build

# Start specific service
docker-compose up web

# Scale services
docker-compose up --scale web=3
```

#### `docker-compose down` - Stop and remove services

```bash
# Stop and remove containers
docker-compose down

# Remove volumes as well
docker-compose down -v

# Remove images as well
docker-compose down --rmi all
```

#### Other Compose Commands

```bash
# View running services
docker-compose ps

# View logs
docker-compose logs
docker-compose logs web

# Follow logs
docker-compose logs -f

# Execute command in service
docker-compose exec web bash

# Run one-off command
docker-compose run web npm test

# Stop services
docker-compose stop

# Start stopped services
docker-compose start

# Restart services
docker-compose restart

# View service configuration
docker-compose config

# Pull latest images
docker-compose pull
```

### 4. Real-World Compose Examples

#### LAMP Stack
```yaml
version: '3.8'

services:
  web:
    image: php:8.0-apache
    ports:
      - "8080:80"
    volumes:
      - ./src:/var/www/html
    depends_on:
      - database

  database:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: myapp
      MYSQL_USER: user
      MYSQL_PASSWORD: password
    volumes:
      - db_data:/var/lib/mysql
    ports:
      - "3306:3306"

  phpmyadmin:
    image: phpmyadmin:latest
    environment:
      PMA_HOST: database
      PMA_USER: user
      PMA_PASSWORD: password
    ports:
      - "8081:80"
    depends_on:
      - database

volumes:
  db_data:
```

#### Node.js Application with Redis
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
    restart: unless-stopped

  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - app
    restart: unless-stopped

volumes:
  redis_data:
```

#### WordPress with MySQL
```yaml
version: '3.8'

services:
  wordpress:
    image: wordpress:latest
    ports:
      - "8080:80"
    environment:
      WORDPRESS_DB_HOST: db:3306
      WORDPRESS_DB_NAME: wordpress
      WORDPRESS_DB_USER: wordpress
      WORDPRESS_DB_PASSWORD: password
    volumes:
      - wp_data:/var/www/html
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: wordpress
      MYSQL_USER: wordpress
      MYSQL_PASSWORD: password
      MYSQL_ROOT_PASSWORD: rootpassword
    volumes:
      - db_data:/var/lib/mysql

volumes:
  wp_data:
  db_data:
```

---

## Registry Operations

### 1. Docker Hub Operations

#### Login and Authentication
```bash
# Login to Docker Hub
docker login

# Login with username
docker login -u username

# Logout
docker logout

# Login to private registry
docker login registry.company.com
```

#### Working with Repositories
```bash
# Search for images
docker search nginx

# Pull image
docker pull nginx:latest

# Tag image for push
docker tag myapp:latest username/myapp:latest

# Push image
docker push username/myapp:latest

# Push specific tag
docker push username/myapp:v1.0
```

### 2. Private Registry

#### Setting up Local Registry
```bash
# Run local registry
docker run -d -p 5000:5000 --name registry registry:2

# Tag image for local registry
docker tag myapp localhost:5000/myapp

# Push to local registry
docker push localhost:5000/myapp

# Pull from local registry
docker pull localhost:5000/myapp
```

#### Registry with Authentication
```yaml
# docker-compose.yml for private registry
version: '3.8'

services:
  registry:
    image: registry:2
    ports:
      - "5000:5000"
    environment:
      REGISTRY_AUTH: htpasswd
      REGISTRY_AUTH_HTPASSWD_REALM: Registry Realm
      REGISTRY_AUTH_HTPASSWD_PATH: /auth/htpasswd
      REGISTRY_STORAGE_FILESYSTEM_ROOTDIRECTORY: /data
    volumes:
      - ./auth:/auth
      - ./data:/data
```

---

## Monitoring and Debugging

### 1. Container Monitoring

#### Resource Usage
```bash
# Real-time stats
docker stats

# Specific containers
docker stats container1 container2

# One-time stats
docker stats --no-stream

# Format output
docker stats --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}"
```

#### Process Information
```bash
# List processes in container
docker top container_name

# Container resource limits
docker inspect container_name | grep -i memory
```

### 2. Debugging Containers

#### Container Logs
```bash
# View all logs
docker logs container_name

# Follow logs
docker logs -f container_name

# Last N lines
docker logs --tail 100 container_name

# Logs with timestamps
docker logs -t container_name

# Logs between time range
docker logs --since 2024-01-01T10:00:00 --until 2024-01-01T11:00:00 container_name
```

#### Troubleshooting
```bash
# Check container status
docker ps -a

# Inspect container details
docker inspect container_name

# Execute interactive shell
docker exec -it container_name bash

# Copy files from container
docker cp container_name:/path/to/file ./local/path

# Copy files to container
docker cp ./local/file container_name:/path/to/destination

# Check container changes
docker diff container_name
```

### 3. Health Checks

#### Dockerfile Health Check
```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1
```

#### Compose Health Check
```yaml
services:
  web:
    image: nginx
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 30s
```

#### Check Health Status
```bash
# View health status
docker ps

# Inspect health check results
docker inspect --format='{{.State.Health.Status}}' container_name
```

---

## Best Practices

### 1. Dockerfile Best Practices

#### Optimize Image Size
```dockerfile
# Use minimal base images
FROM alpine:latest

# Use multi-stage builds
FROM node:16 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:16-alpine
COPY --from=builder /app/node_modules ./node_modules
COPY . .
CMD ["npm", "start"]

# Combine RUN commands
RUN apt-get update && \
    apt-get install -y curl && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Use .dockerignore
# .dockerignore file:
node_modules
npm-debug.log
.git
.gitignore
README.md
```

#### Security Best Practices
```dockerfile
# Run as non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001
USER nextjs

# Use specific image tags
FROM node:16.14.0-alpine

# Don't add secrets to image
# Use build args for non-sensitive data
ARG BUILD_VERSION
ENV BUILD_VERSION=${BUILD_VERSION}

# Scan for vulnerabilities
# docker scan myimage:latest
```

### 2. Container Best Practices

#### Resource Management
```bash
# Set memory limits
docker run -m 512m myapp

# Set CPU limits
docker run --cpus="1.5" myapp

# Set restart policy
docker run --restart=unless-stopped myapp
```

#### Logging
```bash
# Configure log driver
docker run --log-driver=json-file --log-opt max-size=10m --log-opt max-file=3 myapp

# Use centralized logging
docker run --log-driver=syslog --log-opt syslog-address=tcp://192.168.1.1:514 myapp
```

### 3. Production Deployment

#### Environment Configuration
```yaml
# Production docker-compose.yml
version: '3.8'

services:
  app:
    image: myapp:${VERSION}
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
      restart_policy:
        condition: on-failure
        delay: 5s
        max_attempts: 3
    environment:
      - NODE_ENV=production
    secrets:
      - db_password

secrets:
  db_password:
    external: true
```

#### Security Hardening
```bash
# Use Docker secrets for sensitive data
echo "mysecretpassword" | docker secret create db_password -

# Enable user namespaces
# Add to /etc/docker/daemon.json:
{
  "userns-remap": "default"
}

# Use Docker Bench Security
docker run -it --net host --pid host --userns host --cap-add audit_control \
  -e DOCKER_CONTENT_TRUST=$DOCKER_CONTENT_TRUST \
  -v /var/lib:/var/lib \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v /usr/lib/systemd:/usr/lib/systemd \
  -v /etc:/etc --label docker_bench_security \
  docker/docker-bench-security
```

---

## Real-World Examples

### 1. Microservices Application

```yaml
# docker-compose.yml for microservices
version: '3.8'

services:
  # API Gateway
  api-gateway:
    build: ./api-gateway
    ports:
      - "80:3000"
    environment:
      - USER_SERVICE_URL=http://user-service:3000
      - ORDER_SERVICE_URL=http://order-service:3000
    depends_on:
      - user-service
      - order-service

  # User Service
  user-service:
    build: ./user-service
    environment:
      - DATABASE_URL=postgresql://user:password@user-db:5432/users
    depends_on:
      - user-db

  user-db:
    image: postgres:13
    environment:
      POSTGRES_DB: users
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - user_db_data:/var/lib/postgresql/data

  # Order Service
  order-service:
    build: ./order-service
    environment:
      - DATABASE_URL=postgresql://user:password@order-db:5432/orders
      - REDIS_URL=redis://redis:6379
    depends_on:
      - order-db
      - redis

  order-db:
    image: postgres:13
    environment:
      POSTGRES_DB: orders
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - order_db_data:/var/lib/postgresql/data

  # Redis for caching
  redis:
    image: redis:6-alpine
    volumes:
      - redis_data:/data

  # Monitoring
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana

volumes:
  user_db_data:
  order_db_data:
  redis_data:
  grafana_data:
```

### 2. Development Environment

```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile.dev
    volumes:
      - .:/app
      - /app/node_modules
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - CHOKIDAR_USEPOLLING=true
    command: npm run dev

  database:
    image: postgres:13
    environment:
      POSTGRES_DB: myapp_dev
      POSTGRES_USER: dev
      POSTGRES_PASSWORD: dev
    ports:
      - "5432:5432"
    volumes:
      - dev_db_data:/var/lib/postgresql/data

  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"

volumes:
  dev_db_data:
```

```dockerfile
# Dockerfile.dev
FROM node:16

WORKDIR /app

# Install nodemon for development
RUN npm install -g nodemon

COPY package*.json ./
RUN npm install

EXPOSE 3000

CMD ["nodemon", "server.js"]
```

### 3. CI/CD Pipeline Example

```yaml
# .github/workflows/docker.yml
name: Docker Build and Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v1
    
    - name: Login to DockerHub
      uses: docker/login-action@v1
      with:
        username: ${{ secrets.DOCKERHUB_USERNAME }}
        password: ${{ secrets.DOCKERHUB_TOKEN }}
    
    - name: Build and push
      uses: docker/build-push-action@v2
      with:
        context: .
        push: true
        tags: |
          myusername/myapp:latest
          myusername/myapp:${{ github.sha }}
        cache-from: type=gha
        cache-to: type=gha,mode=max

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - name: Deploy to production
      run: |
        # Deploy commands here
        echo "Deploying to production..."
```

### 4. Backup and Restore Scripts

```bash
#!/bin/bash
# backup.sh - Database backup script

CONTAINER_NAME="postgres_db"
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
docker exec $CONTAINER_NAME pg_dump -U postgres myapp > $BACKUP_DIR/backup_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/backup_$DATE.sql

# Clean up old backups (keep last 7 days)
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

```bash
#!/bin/bash
# restore.sh - Database restore script

CONTAINER_NAME="postgres_db"
BACKUP_FILE=$1

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: $0 <backup_file>"
    exit 1
fi

# Restore database
if [[ $BACKUP_FILE == *.gz ]]; then
    gunzip -c $BACKUP_FILE | docker exec -i $CONTAINER_NAME psql -U postgres myapp
else
    docker exec -i $CONTAINER_NAME psql -U postgres myapp < $BACKUP_FILE
fi

echo "Restore completed from: $BACKUP_FILE"
```

---

## Troubleshooting Common Issues

### 1. Container Won't Start

```bash
# Check container logs
docker logs container_name

# Check container configuration
docker inspect container_name

# Run container interactively to debug
docker run -it --entrypoint bash image_name

# Check if port is already in use
netstat -tulpn | grep :8080
```

### 2. Image Build Failures

```bash
# Build with verbose output
docker build --progress=plain --no-cache .

# Check Dockerfile syntax
docker build --dry-run .

# Debug specific layer
docker run -it image_id_from_failed_layer bash
```

### 3. Network Issues

```bash
# Check container networks
docker network ls
docker network inspect bridge

# Test connectivity between containers
docker exec container1 ping container2

# Check port bindings
docker port container_name
```

### 4. Performance Issues

```bash
# Monitor resource usage
docker stats

# Check container processes
docker top container_name

# Analyze image layers
docker history image_name
```

---

## Useful Docker Commands Summary

### Quick Reference

```bash
# Container lifecycle
docker run -d --name myapp myimage     # Run detached
docker stop myapp                      # Stop container
docker start myapp                     # Start container
docker restart myapp                   # Restart container
docker rm myapp                        # Remove container

# Image operations
docker build -t myapp .                # Build image
docker pull nginx                      # Pull image
docker push myapp                      # Push image
docker rmi myapp                       # Remove image

# Information commands
docker ps                              # List running containers
docker ps -a                           # List all containers
docker images                          # List images
docker logs myapp                      # View logs
docker inspect myapp                   # Detailed info
docker stats                           # Resource usage

# Cleanup commands
docker system prune                    # Remove unused data
docker container prune                 # Remove stopped containers
docker image prune                     # Remove unused images
docker volume prune                    # Remove unused volumes
docker network prune                   # Remove unused networks

# Docker Compose
docker-compose up -d                   # Start services
docker-compose down                    # Stop services
docker-compose logs                    # View logs
docker-compose exec service bash      # Execute command
```

---

## Resources and Further Learning

### Official Documentation
- [Docker Documentation](https://docs.docker.com/)
- [Docker Hub](https://hub.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)

### Best Practices Guides
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Dockerfile Best Practices](https://docs.docker.com/develop/dockerfile_best_practices/)

### Security Resources
- [Docker Security](https://docs.docker.com/engine/security/)
- [Docker Bench Security](https://github.com/docker/docker-bench-security)

### Monitoring Tools
- [Portainer](https://www.portainer.io/) - Docker GUI management
- [cAdvisor](https://github.com/google/cadvisor) - Container monitoring
- [Docker Desktop](https://www.docker.com/products/docker-desktop) - Local development

---

This comprehensive guide covers the essential Docker commands and concepts you'll need for containerizing applications, managing containers, and deploying multi-container applications. Start with the basics and gradually work your way up to more complex scenarios. Practice with real projects to solidify your understanding!

---

## Podman: Docker Alternative and Compatibility

Podman is an open-source container engine that is compatible with Docker images and commands. It offers a daemonless architecture and rootless container support, making it a popular alternative to Docker, especially for development and security-focused environments.

### Podman vs Docker

| Feature            | Docker                        | Podman                          |
|--------------------|------------------------------|----------------------------------|
| Daemon             | Requires background daemon    | Daemonless (no central daemon)   |
| Rootless Support   | Limited (via Docker Desktop)  | Native rootless containers       |
| CLI Compatibility  | `docker` CLI                  | `podman` CLI (Docker-compatible) |
| Compose Support    | Docker Compose                | Podman Compose (compatible)      |
| Image Format       | OCI/Docker images             | OCI/Docker images                |
| API                | Docker REST API               | Docker-compatible REST API (optional) |

### Running Docker Images with Podman

Podman can run Docker images directly, as both use the OCI image format.

```bash
# Pull a Docker image using Podman
podman pull nginx

# Run a container (same syntax as Docker)
podman run -d --name web-server -p 8080:80 nginx

# List running containers
podman ps

# View logs
podman logs web-server

# Remove container
podman rm -f web-server
```

### Podman CLI Compatibility

You can alias `docker` to `podman` for most commands:

```bash
alias docker=podman
```

This allows you to use existing Docker commands and scripts with Podman.

### Podman Compose

Podman supports Docker Compose files via [podman-compose](https://github.com/containers/podman-compose):

```bash
# Install podman-compose (Python package)
pip install podman-compose

# Use docker-compose.yml as usual
podman-compose up
```

### Rootless Containers

Podman allows running containers as a non-root user by default, improving security:

```bash
# Run container as your user (no sudo needed)
podman run -it alpine sh
```

### Further Reading

- [Podman Official Documentation](https://podman.io/)
- [Podman vs Docker](https://docs.podman.io/en/latest/markdown/podman-vs-docker.html)
- [Podman Compose](https://github.com/containers/podman-compose)

