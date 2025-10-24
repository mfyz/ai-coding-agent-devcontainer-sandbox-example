#!/bin/bash

# Get project name from current directory
PROJECT_NAME=$(basename "$(pwd)")
export PROJECT_NAME

CONTAINER_NAME="${PROJECT_NAME}-dev-container"

# Ensure container is running using start.sh
./start.sh

echo ""
echo "================================================================"
echo "  Installing dependencies and starting Fastify app..."
echo "================================================================"
echo ""

# Install dependencies and start the app as devuser
docker exec -it -u devuser "$CONTAINER_NAME" bash -c "cd /workspace && npm install && npm start"
