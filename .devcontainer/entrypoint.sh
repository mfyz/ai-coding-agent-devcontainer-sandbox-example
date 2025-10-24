#!/bin/bash

# Initialize firewall (must run as root)
/usr/local/bin/init-firewall.sh

# Keep container alive
tail -f /dev/null
