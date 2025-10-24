FROM node:22-bookworm

# Install essential development tools and iptables for firewall
RUN apt-get update && apt-get install -y \
    git \
    curl \
    wget \
    vim \
    zsh \
    iptables \
    iproute2 \
    sudo \
    && rm -rf /var/lib/apt/lists/*

# Create a non-root user (no sudo access for security)
# Check if user with UID 1000 exists, if so use different UID
RUN if id -u 1000 >/dev/null 2>&1; then \
        useradd -m -s /bin/bash -u 1001 devuser; \
    else \
        useradd -m -s /bin/bash -u 1000 devuser; \
    fi

# Copy scripts (needs to be done as root)
COPY init-firewall.sh /usr/local/bin/init-firewall.sh
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/init-firewall.sh && \
    chmod +x /usr/local/bin/entrypoint.sh

# Set working directory and ensure proper permissions
WORKDIR /workspace
RUN chown -R devuser:devuser /workspace

# Ensure devuser home directory has correct permissions
RUN chown -R devuser:devuser /home/devuser

# Switch to devuser for all application installations
USER devuser

# Install Claude Code CLI as devuser (installs to ~/.local/bin)
RUN curl -fsSL https://claude.ai/install.sh | bash

# Add devuser's local bin to PATH
ENV PATH="/home/devuser/.local/bin:${PATH}"

# Verify Claude Code installation
RUN which claude && claude --version || echo "Claude installation check completed"

# Switch back to root for entrypoint (firewall needs root)
USER root

# Use entrypoint script to initialize firewall
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
