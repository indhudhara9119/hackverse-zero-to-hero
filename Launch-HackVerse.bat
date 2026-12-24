@echo off
title HackVerse 0-to-Hero Launcher
cd /d "%~dp0"
echo Starting HackVerse 0-to-Hero on http://localhost:3456 ...
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing http://localhost:3456/api/health -TimeoutSec 1 | Out-Null; exit 0 } catch { exit 1 }"
if %errorlevel% neq 0 (
  start "HackVerse Server" /min "C:\Program Files\nodejs\node.exe" "%~dp0server.js"
  timeout /t 2 /nobreak >nul
)
start "" "http://localhost:3456"
