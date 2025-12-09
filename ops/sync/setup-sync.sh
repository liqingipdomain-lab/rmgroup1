#!/usr/bin/env bash
set -euo pipefail

SRC_HOST="16.176.140.21"
DST_HOST="43.128.81.191"

echo "Installing lsyncd and rsync..."
sudo apt update
sudo apt install -y lsyncd rsync openssh-client

echo "Placing config..."
sudo mkdir -p /etc/lsyncd /var/log/lsyncd
sudo cp -f ops/sync/lsyncd.conf.lua /etc/lsyncd/lsyncd.conf.lua
sudo cp -f ops/sync/lsyncd-logs.service /etc/systemd/system/lsyncd-logs.service

echo "Reloading systemd..."
sudo systemctl daemon-reload
sudo systemctl enable --now lsyncd-logs

echo "Done. Ensure SSH key from source to target allows login:"
echo "  ssh-copy-id root@${DST_HOST}"

