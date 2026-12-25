@echo off
title Login to GitHub for HackVerse (one-time)
echo.
echo  HackVerse needs your GitHub approval ONCE to publish your free live link.
echo  A browser window will open - log in to GitHub and click Authorize.
echo.
gh auth login --hostname github.com --git-protocol https --web
echo.
echo  Finished! You can close this window and tell OpenCode: done
pause
