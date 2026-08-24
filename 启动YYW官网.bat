@echo off
setlocal
cd /d "%~dp0"

powershell.exe -NoProfile -Command "Start-Process cmd.exe -WorkingDirectory $PWD -ArgumentList '/k', 'npm run dev -- --host 127.0.0.1 --port 5173'; Start-Sleep -Seconds 3; Start-Process 'http://localhost:5173'"
