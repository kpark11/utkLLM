#!/bin/bash

## WIP


# --- CONFIGURATION ---
IMAGE_NAME="ilabutk/witai-app"
TAG=$(date +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)
PROD_HOST="viridian.ise.utk.edu"
PROD_USER="xli27"
PROD_KEY="$HOME/.ssh/dock_id_rsa"
DOCKERHUB_USER="ilabutk"

# Prompt for Docker Hub password securely if not set
if [ -z "$DOCKERHUB_PASS" ]; then
  read -s -p "Enter Docker Hub password for $DOCKERHUB_USER: " DOCKERHUB_PASS
  echo
fi

# Check for required commands
for cmd in docker ssh git; do
  if ! command -v $cmd &>/dev/null; then
    echo "❌ Required command '$cmd' not found. Aborting."
    exit 1
  fi
done


# --- BUILD & PUSH ---
set -e

echo "🔨 Building Docker image..."
docker build --pull --no-cache -t ilabutk/witai-app:$TAG -t ilabutk/witai-app:latest .

echo "🔑 Logging in to Docker Hub..."
echo "$DOCKERHUB_PASS" | docker login -u "$DOCKERHUB_USER" --password-stdin


echo "📤 Pushing images to Docker Hub..."
docker push ilabutk/witai-app:$TAG
docker push ilabutk/witai-app:latest

# --- DEPLOY ON PRODUCTION ---
echo "🚀 Deploying to production server..."
ssh -i "$PROD_KEY" "$PROD_USER@$PROD_HOST" bash -s <<'EOF'
set -e
IMAGE_NAME="ilabutk/witai-app"
TAG="$TAG"
DOCKERHUB_USER="$DOCKERHUB_USER"
DOCKERHUB_PASS="$DOCKERHUB_PASS"

echo "🔑 Logging in to Docker Hub on server..."
echo "\"\$DOCKERHUB_PASS\"" | docker login -u "\$DOCKERHUB_USER" --password-stdin

echo "📥 Pulling latest image..."
docker pull "ilabutk/witai-app:\$TAG"

echo "🛑 Stopping and removing old container..."
docker stop witai-app || true
docker rm witai-app || true

echo "🏗️ Starting new container..."
docker run -d --name witai-app --restart always --network viridian_network \
      --env "VIRTUAL_HOST=m3.viridian.ise.utk.edu" \
      --env "LETSENCRYPT_HOST=m3.viridian.ise.utk.edu" \
      --env "LETSENCRYPT_EMAIL=ilab.utk@gmail.com" "ilabutk/witai-app:\$TAG"

echo "✅ Deployment complete!"
EOF