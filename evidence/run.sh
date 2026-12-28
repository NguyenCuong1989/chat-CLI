#!/bin/bash
# Chạy một lệnh, ghi lệnh + output vào evidence/commands.log
cd /home/user/chat-CLI
echo "\$ $*" >> evidence/commands.log
timeout 120 "$@" 2>&1 | tee -a evidence/commands.log | head -${LINES_MAX:-40}
echo "[exit=${PIPESTATUS[0]}]" >> evidence/commands.log
