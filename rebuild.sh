#!/bin/bash

# Get project name from current directory
PROJECT_NAME=$(basename "$(pwd)")
export PROJECT_NAME

CONTAINER_NAME="${PROJECT_NAME}-dev-container"
COMPOSE_FILE=".devcontainer/docker-compose.yml"

echo "🔄 Rebuilding container for project: $PROJECT_NAME..."
echo ""

# Stop container if running
if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "🛑 Stopping running container..."
    PROJECT_NAME="$PROJECT_NAME" docker-compose -p "$PROJECT_NAME" -f "$COMPOSE_FILE" stop
fi

# Remove container if exists
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "🗑️  Removing old container..."
    docker rm "$CONTAINER_NAME"
fi

# Remove image to force full rebuild
echo "🗑️  Removing old image..."
PROJECT_NAME="$PROJECT_NAME" docker-compose -p "$PROJECT_NAME" -f "$COMPOSE_FILE" down --rmi local 2>/dev/null || true

# Rebuild and start
echo ""
echo "🔨 Building fresh container..."
PROJECT_NAME="$PROJECT_NAME" docker-compose -p "$PROJECT_NAME" -f "$COMPOSE_FILE" up -d --build --force-recreate

echo ""
echo "⏳ Waiting for container to be ready..."
sleep 5

echo ""
echo "✅ Container rebuilt successfully!"
echo ""
echo "You can now use:"
echo "  ./shell.sh   - Enter container shell"
echo "  ./claude.sh  - Run Claude Code"
echo "  ./run.sh     - Run the Fastify app"
