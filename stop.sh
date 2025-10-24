#!/bin/bash

# Get project name from current directory
PROJECT_NAME=$(basename "$(pwd)")
export PROJECT_NAME

CONTAINER_NAME="${PROJECT_NAME}-dev-container"
COMPOSE_FILE=".devcontainer/docker-compose.yml"

echo "Checking container status for project: $PROJECT_NAME..."

# Check if container is running
if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "🛑 Stopping container '${CONTAINER_NAME}'..."
    PROJECT_NAME="$PROJECT_NAME" docker-compose -p "$PROJECT_NAME" -f "$COMPOSE_FILE" stop
    echo "✅ Container stopped successfully."
    exit 0
fi

# Check if container exists but is already stopped
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "⚠️  Container '${CONTAINER_NAME}' is already stopped."
    exit 0
fi

# Container doesn't exist
echo "⚠️  Container '${CONTAINER_NAME}' does not exist."
exit 0
