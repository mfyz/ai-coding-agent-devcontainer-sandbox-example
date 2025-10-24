# AI Agent Dev Container - Sandbox Example

A secure, isolated development container for running Claude Code (Later: Codex CLI, Gemini CLI, and other AI agents) with network firewall restrictions.

Deny all access by default, allow only whitelisted domains.

## Quick Start

```bash
# One command to start everything
./run.sh

# Open http://localhost:3000 to see firewall demo
```

**Or manually:**
```bash
./shell.sh        # Enter container shell
npm install       # Install dependencies
npm start         # Start the app
```

## Helper Scripts

| Script | Purpose |
|--------|---------|
| **`./run.sh`** | 🚀 **Quick start** - Start container, install deps, run app (all-in-one) |
| **`./start.sh`** | Start the container (builds if needed, graceful if already running) |
| **`./stop.sh`** | Stop the running container |
| **`./rebuild.sh`** | 🔄 Rebuild container from scratch (stops, removes, rebuilds) |
| **`./shell.sh`** | Enter container shell at `/workspace` (as devuser, use `--root` for root access) |
| **`./claude.sh`** | Enter container and run Claude Code with bypass permissions |

## Application (`src` folder)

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

## Architecture

- **Claude Code runs INSIDE the container** - cannot access host filesystem or run host commands
- **Network firewall** - Only whitelisted domains accessible (iptables rules)
- **Isolated credentials** - Claude authentication stored in Docker volume, not on host
- **Source code mounted** - `src/` folder accessible in container at `/workspace`
- **Project-scoped resources** - Container, volumes, and stack use project folder name as prefix (e.g., `ai-coding-agent-devcontainer-sandbox-example-dev-container`)

This means you can have multiple projects with dev containers without conflicts!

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

## Testing the Firewall

1. Start the container: `./shell.sh`
2. Install and run app: `npm install && npm start`
3. Open http://localhost:3000
4. See API calls and images - whitelisted succeed, blocked fail
5. Alternatively, run shell,sh and try to access random domains (other than whitelisted ones), i.e: `curl google.com` (and observe it will NOT have access, it will timeout)

## Requirements

- Docker and Docker Compose
- Port 3000 available

**Note:** The first time you run `./start.sh` (or any script that starts the container), it will build the container and install Claude Code CLI inside it. This may take a few minutes.

## Security Model

The container uses iptables with a **default-deny policy**. Only explicitly whitelisted domains can be accessed. This demonstrates how to run Claude Code in a restricted network environment for secure development.
