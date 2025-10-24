#!/bin/bash

# Get project name from current directory
PROJECT_NAME=$(basename "$(pwd)")
export PROJECT_NAME

CONTAINER_NAME="${PROJECT_NAME}-dev-container"

# Ensure container is running using start.sh
./start.sh

echo ""
echo "================================================================"
echo "  Starting Claude Code in sandbox container..."
echo "  - Claude Code runs inside this isolated environment"
echo "  - Network access is restricted by firewall rules"
echo "  - Only mounted volumes are accessible"
echo "  - Running with --dangerously-skip-permissions"
echo "================================================================"
echo ""

# Execute Claude Code inside the container as devuser with bypass permissions
docker exec -it -u devuser "$CONTAINER_NAME" bash -c "cd /workspace && claude --dangerously-skip-permissions"
