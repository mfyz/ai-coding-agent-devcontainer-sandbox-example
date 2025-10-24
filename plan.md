# Dev Container Setup Plan

## Overview
Set up a secure Claude Code development container with network isolation and selective internet access to demonstrate firewall capabilities.

**Key Architecture Decision**: Claude Code runs INSIDE the container, not on the host. This ensures Claude can only access files mounted into the container and can only run commands within the container environment. The firewall rules apply to all of Claude's network requests.

## Project Structure

```
.
├── .devcontainer/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── init-firewall.sh
├── src/
│   ├── index.js
│   └── package.json
├── run.sh (quick start: build, install, run app)
├── start.sh (start/build container gracefully)
├── stop.sh (stop container)
├── rebuild.sh (rebuild container from scratch)
├── shell.sh (enter container shell)
├── claude.sh (enter container and run Claude Code)
├── README.md
└── plan.md (this file)
```

## Architecture Diagram

```
┌─────────────────────────────────────┐
│   Host Machine                      │
│                                     │
│   Runs:                             │
│   docker-compose up -d              │
│   docker exec -it dev bash          │
└─────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│   Docker Container                  │
│   ┌───────────────────────────────┐ │
│   │ Firewall (init-firewall.sh)   │ │
│   │ ✅ api.anthropic.com           │ │
│   │ ✅ claude.ai                   │ │
│   │ ✅ statsig.anthropic.com       │ │
│   │ ✅ sentry.io                   │ │
│   │ ✅ registry.npmjs.org          │ │
│   │ ✅ jsonplaceholder.typicode... │ │
│   │ ✅ picsum.photos               │ │
│   │ ❌ placehold.co.               │ │
│   │ ❌ api.publicapis.org          │ │
│   │ ❌ Everything else             │ │
│   └───────────────────────────────┘ │
│                                     │
│   Inside container:                 │
│   - Claude Code runs here           │
│   - Node.js app runs here           │
│   - All network requests filtered   │
└─────────────────────────────────────┘
```

## Setup Steps

### 1. Install Prerequisites
- Ensure Docker is installed and running
- Claude Code installed on host (to copy into container)

### 2. Create Dev Container Configuration

#### Dockerfile
- Base image: Node.js 22
- Install development tools (git, curl, iptables, etc.)
- Install Claude Code inside the container
- Configure Claude Code credentials
- Run init-firewall.sh on container startup

#### docker-compose.yml
- Define container service
- Mount `src/` folder from host to container (read/write)
- Create isolated Docker volume for Claude Code data:
  - Named volume (e.g., `claude-data`) mounted to `/root/.claude` in container
  - NOT mounted to host - completely isolated
  - Persists authentication, context, and configuration between restarts
  - Credentials never touch the host filesystem
- Set up container networking
- Configure entrypoint to keep container running

#### init-firewall.sh
- **Default-deny network policy** (blocks everything by default)
- **Whitelist Claude Code essential domains:**
  - `api.anthropic.com` - Core Claude API (REQUIRED)
  - `claude.ai` - WebFetch safeguards
  - `statsig.anthropic.com` - Telemetry and metrics
  - `sentry.io` - Error reporting
- **Whitelist development essentials:**
  - `registry.npmjs.org` - npm packages
  - `github.com` - git operations (optional)
- **Whitelist demo API:**
  - `jsonplaceholder.typicode.com` - Whitelisted for demo (API should succeed)
- **Whitelist demo image placeholder:**
  - `placehold.co` - Whitelisted for demo (image should load)
- **Block everything else (demo blocked sites):**
  - `api.publicapis.org` - Blocked for demo (API should fail)
  - `picsum.photos` - Blocked for demo (image should fail to load)
  - All other domains blocked by default

### 3. Create Sample Application

#### src/index.js
A simple Fastify Node.js application that:
- Returns "Hello World" HTML page on the root endpoint
- Makes two fetch calls to demonstrate API network access:
  1. **https://jsonplaceholder.typicode.com/todos/1** - Should succeed (whitelisted)
  2. **https://api.publicapis.org/entries** - Should fail (blocked by firewall)
- Displays fetch results in the HTML response
- Shows two image placeholders to demonstrate static asset loading:
  1. **https://placehold.co/150** - Should load (whitelisted)
  2. **https://picsum.photos/150** - Should fail to load (blocked by firewall)
- Exposes results to show firewall in action for both APIs and static assets

#### src/package.json
- Fastify dependency
- Start script to run the application
- Node.js 22+ required
- Located inside src/ folder (the mounted directory)

### 4. Create Helper Scripts

#### start.sh
Gracefully starts the container:
- Checks if container is already running (skips if yes)
- Starts stopped container if it exists
- Builds and starts container if it doesn't exist
- Idempotent - safe to run multiple times

**Usage:**
```bash
./start.sh
```

#### stop.sh
Stops the running container:
- Checks if container is running
- Gracefully stops the container
- Preserves all data in Docker volumes

**Usage:**
```bash
./stop.sh
```

#### shell.sh
Enters the container shell:
- Ensures container is running (calls start.sh)
- Opens bash shell inside container at /workspace
- Use this to run commands, install packages, or run Claude

**Usage:**
```bash
./shell.sh
```

#### claude.sh
Convenience script for running Claude Code:
- Ensures container is running (calls start.sh)
- Automatically shells into the container
- Ready to run Claude Code commands
- Makes it feel like Claude is running on host, but it's sandboxed in container

**Usage:**
```bash
./claude.sh
```

This gives you the Claude Code UI directly in your terminal, fully sandboxed inside the container.

### 5. Test the Setup

**Option 1: Start container and enter shell (from host):**
```bash
./shell.sh
# Inside container:
npm install
npm start
# Open browser to http://localhost:3000
```

**Option 2: Run Claude Code (from host):**
```bash
./claude.sh
# Inside container, you can run:
claude
```

**Option 3: Manual container management:**
```bash
./start.sh   # Start container
./shell.sh   # Enter shell
./stop.sh    # Stop container
```

**Test inside container:**
1. Install dependencies: `npm install`
2. Run the Fastify app: `npm start`
3. Open browser to http://localhost:3000
4. Verify:
   - ✅ Whitelisted API (jsonplaceholder) succeeds
   - ❌ Blocked API (publicapis.org) fails
   - ✅ Whitelisted image (placehold.co) loads
   - ❌ Blocked image (picsum.photos) fails
5. Test Claude Code can make API calls to Anthropic
6. Test that Claude can only access mounted files (/workspace)

## Security Model

- **Default Deny**: All external network access blocked by firewall
- **Selective Allow**: Only whitelisted domains accessible
- **Container Isolation**: Claude Code runs INSIDE the container
  - Cannot access host filesystem (except mounted volumes)
  - Cannot run commands on host machine
  - All network requests go through container firewall
- **Demonstration**: Shows practical network isolation for secure development with Claude Code

## Expected Behavior

- ✅ Claude Code runs inside container and can access Anthropic APIs
- ✅ Fastify app starts successfully inside container
- ✅ API fetch to jsonplaceholder.typicode.com succeeds (whitelisted)
- ❌ API fetch to api.publicapis.org fails (blocked by firewall)
- ✅ Image from placehold.co loads successfully (whitelisted)
- ❌ Image from picsum.photos fails to load (blocked by firewall)
- ✅ Claude Code can run with `--dangerously-skip-permissions` safely
- ✅ Claude cannot access host filesystem outside mounted volumes
- ✅ Claude cannot run commands on host machine

## Key Points

- **The `src/` folder is mounted** from host to container - changes persist
- **Claude's data uses isolated Docker volume** - NOT accessible from host
  - First run: Authenticate Claude Code inside container
  - Subsequent runs: Authentication and context persist automatically
  - Credentials and conversation history stored only in Docker volume
  - More secure: Host filesystem never sees Claude credentials
  - Volume persists across container restarts and rebuilds
- **Claude Code runs INSIDE the container** - this is the security boundary
- **All network access is filtered** through iptables firewall rules
- **Claude Code needs 4 Anthropic domains whitelisted** to function properly:
  - api.anthropic.com (required)
  - claude.ai (WebFetch)
  - statsig.anthropic.com (telemetry)
  - sentry.io (error reporting)
- Only use with trusted repositories (Claude has access to mounted files)
