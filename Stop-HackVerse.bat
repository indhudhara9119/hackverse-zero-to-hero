@echo off
title Stop HackVerse Server
echo Stopping HackVerse server running on port 3456...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3456 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"
echo Done! HackVerse server stopped.
pause
