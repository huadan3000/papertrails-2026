@echo off
cd /d "%~dp0"
powershell -NoProfile -Command "try { $null = Invoke-WebRequest -Uri 'http://127.0.0.1:8831/' -UseBasicParsing -TimeoutSec 1; exit 0 } catch { exit 1 }"
if errorlevel 1 (
  start "2026 Preview" /min node preview.cjs 8831
  timeout /t 2 /nobreak >nul
)
start "" "http://127.0.0.1:8831/papertrails-2026/index.html?story=1&quality=med&hint=0"
