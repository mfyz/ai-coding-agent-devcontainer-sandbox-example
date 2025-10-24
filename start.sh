#!/bin/bash

# Get project name from current directory
PROJECT_NAME=$(basename "$(pwd)")
export PROJECT_NAME

CONTAINER_NAME="${PROJECT_NAME}-dev-container"
COMPOSE_FILE=".devcontainer/docker-compose.yml"

echo "Checking container status for project: $PROJECT_NAME..."

# Check if container exists and is running
if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "✅ Container '${CONTAINER_NAME}' is already running."
    exit 0
fi

# Check if container exists but is stopped
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "📦 Container '${CONTAINER_NAME}' exists but is stopped. Starting..."
    PROJECT_NAME="$PROJECT_NAME" docker-compose -p "$PROJECT_NAME" -f "$COMPOSE_FILE" start
    echo "Waiting for container to be ready..."
    sleep 2
    echo "✅ Container started successfully."
    exit 0
fi

# Container doesn't exist, build and start
echo "🔨 Container '${CONTAINER_NAME}' does not exist. Building and starting..."
PROJECT_NAME="$PROJECT_NAME" docker-compose -p "$PROJECT_NAME" -f "$COMPOSE_FILE" up -d --build
echo "Waiting for container to be ready..."
sleep 3
echo "✅ Container built and started successfully."
