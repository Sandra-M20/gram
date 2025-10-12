@echo off
echo Resetting GramConnect server...
taskkill /F /IM node.exe >nul 2>&1
del .server.lock 2>nul
timeout 1 >nul
echo Starting fresh server...
start node src/server-clean.js
echo Done! Server is ready.
pause
