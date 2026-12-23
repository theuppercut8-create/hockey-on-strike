@echo off
title Hockey On Strike — Live Share Link
cd /d "%~dp0"
echo Starting Hockey On Strike server on http://localhost:4000 ...
start "HOS Server" cmd /k "node server/index.js"
timeout /t 2 /nobreak >nul
echo.
echo Creating FREE public share link (for mobile, laptop & friends)...
echo Keep this window open while sharing!
echo.
ssh -T -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:localhost:4000 nokey@localhost.run
