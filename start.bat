@echo off
setlocal enabledelayedexpansion

cd /d "%~dp0app"

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm was not found. Please install Node.js first.
  pause
  exit /b 1
)

echo Cleaning old local app servers on ports 1100-1150...
powershell -NoProfile -ExecutionPolicy Bypass -Command "1100..1150 | ForEach-Object { Get-NetTCPConnection -LocalPort $_ -State Listen -ErrorAction SilentlyContinue } | Select-Object -ExpandProperty OwningProcess -Unique | Where-Object { $_ -gt 0 } | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }" >nul 2>nul

set "PORT="
for /l %%P in (1100,1,1150) do (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "if (Get-NetTCPConnection -LocalPort %%P -State Listen -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }" >nul 2>nul
  if not errorlevel 1 (
    set "PORT=%%P"
    goto :PORT_FOUND
  )
)

echo [ERROR] No available port found between 1100 and 1150.
pause
exit /b 1

:PORT_FOUND
echo Using port !PORT!

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

set "APP_URL=http://127.0.0.1:!PORT!"
echo Starting Ziwei app at !APP_URL!

start "" powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -Command "Start-Sleep -Seconds 3; Start-Process '!APP_URL!'"

call npm run dev -- --host 127.0.0.1 --port !PORT! --strictPort

echo.
echo Server stopped.
pause
