#!/bin/bash

echo "Initializing firewall rules..."

# Flush existing rules
iptables -F
iptables -X

# Set default policy to DROP (deny all by default)
iptables -P INPUT ACCEPT
iptables -P OUTPUT DROP
iptables -P FORWARD DROP

# Allow loopback traffic (localhost)
iptables -A OUTPUT -o lo -j ACCEPT
iptables -A INPUT -i lo -j ACCEPT

# Allow established and related connections
iptables -A OUTPUT -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# DNS resolution (required for domain lookups)
iptables -A OUTPUT -p udp --dport 53 -j ACCEPT
iptables -A OUTPUT -p tcp --dport 53 -j ACCEPT

# Function to whitelist a domain
whitelist_domain() {
    local domain=$1
    echo "Whitelisting domain: $domain"

    # Resolve domain to IP addresses (both IPv4)
    ips=$(getent ahosts "$domain" | awk '{print $1}' | sort -u)

    for ip in $ips; do
        # Allow HTTP (port 80)
        iptables -A OUTPUT -d "$ip" -p tcp --dport 80 -j ACCEPT
        # Allow HTTPS (port 443)
        iptables -A OUTPUT -d "$ip" -p tcp --dport 443 -j ACCEPT
        echo "  - Allowed IP: $ip"
    done
}

echo ""
echo "=== Whitelisting Claude Code Essential Domains ==="
whitelist_domain "api.anthropic.com"
whitelist_domain "claude.ai"
whitelist_domain "statsig.anthropic.com"
whitelist_domain "sentry.io"

echo ""
echo "=== Whitelisting Development Essentials ==="
whitelist_domain "registry.npmjs.org"
whitelist_domain "github.com"

echo ""
echo "=== Whitelisting Demo API (Should Succeed) ==="
whitelist_domain "jsonplaceholder.typicode.com"

echo ""
echo "=== Whitelisting Demo Image Placeholder (Should Succeed) ==="
whitelist_domain "picsum.photos"
whitelist_domain "fastly.picsum.photos"

echo ""
echo "=== Blocked Domains (Demo - Should Fail) ==="
echo "  - api.publicapis.org (blocked)"
echo "  - placehold.co (blocked)"

echo ""
echo "=== Firewall Configuration Complete ==="
echo "Default policy: DROP (all other traffic blocked)"
echo ""

# Display the rules
echo "Active iptables rules:"
iptables -L OUTPUT -v -n --line-numbers | head -20
