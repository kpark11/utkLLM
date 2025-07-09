#!/bin/bash

## WIP

# --- CONFIGURATION ---
IMAGE_NAME="ilabutk/witai-app"
TAG=$(date +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)
PROD_HOST="viridian.ise.utk.edu"
PROD_USER="xli27"
PROD_KEY="~/.ssh/your_id_rsa"
DOCKERHUB_USER="ilabutk"
DOCKERHUB_PASS="your_dockerhub_password"  # Or use `read -s` for security

# --- BUILD & PUSH ---
echo "🔨 Building Docker image..."
docker build -t ilabutk/witai-app:$TAG -t ilabutk/witai-app:latest .

echo "🔑 Logging in to Docker Hub..."
echo "$DOCKERHUB_PASS" | docker login -u "$DOCKERHUB_USER" --password-stdin

echo "📤 Pushing images to Docker Hub..."
docker push ilabutk/witai-app:$TAG
docker push ilabutk/witai-app:latest

# --- DEPLOY ON PRODUCTION ---
echo "🚀 Deploying to production server..."
ssh -i $PROD_KEY $PROD_USER@$PROD_HOST bash -s <<EOF
  set -e
  echo "🔑 Logging in to Docker Hub on server..."
  echo "$DOCKERHUB_PASS" | docker login -u "$DOCKERHUB_USER" --password-stdin

  echo "📥 Pulling latest image..."
  docker pull ilabutk/witai-app:$TAG

  echo "🛑 Stopping and removing old container..."
  docker stop witai-app || true
  docker rm witai-app || true

  echo "🏗️ Starting new container..."
  docker run -d --name witai-app --restart always --network viridian_network -p 8080:8080 ilabutk/witai-app:$TAG

  echo "✅ Deployment complete!"
EOF