#!/bin/bash

# Get project name from current directory
PROJECT_NAME=$(basename "$(pwd)")
export PROJECT_NAME

CONTAINER_NAME="${PROJECT_NAME}-dev-container"

# Parse arguments
USE_ROOT=false
if [[ "$1" == "-r" || "$1" == "--root" ]]; then
    USE_ROOT=true
fi

# Ensure container is running using start.sh
./start.sh

# Set user based on flag
if [ "$USE_ROOT" = true ]; then
    USER_FLAG=""
    USER_NAME="root"
else
    USER_FLAG="-u devuser"
    USER_NAME="devuser"
fi

echo ""
echo "================================================================"
echo "  Entering container shell as: $USER_NAME"
echo "  - Working directory: /workspace"
echo "  - To run Claude Code: type 'claude'"
echo "  - To exit: type 'exit' or press Ctrl+D"
if [ "$USE_ROOT" = false ]; then
    echo "  - To enter as root: ./shell.sh --root"
fi
echo "================================================================"
echo ""

# Execute bash inside the container
docker exec -it $USER_FLAG "$CONTAINER_NAME" bash -c "cd /workspace && exec bash"
