@echo off
echo Killing any existing Node processes...
taskkill /F /IM node.exe >nul 2>&1
timeout 1 >nul
echo Starting GramConnect in presentation mode...
start "" "node.exe" src/server-clean.js
echo Server started! Access at: http://localhost:5000
pause
