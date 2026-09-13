@echo off
setlocal
title vIbeT Launcher
cd /d "%~dp0"

echo ============================================
echo   vIbeT - Launching backend + mobile
echo ============================================

REM ---------- Find free Expo port (8081 -> 8082 -> 8083) ----------
set "EXPO_PORT=8081"
netstat -ano | findstr ":8081" | findstr "LISTENING" >nul
if not errorlevel 1 (
  echo [mobile] Port 8081 busy - trying 8082
  set "EXPO_PORT=8082"
  netstat -ano | findstr ":8082" | findstr "LISTENING" >nul
  if not errorlevel 1 (
    echo [mobile] Port 8082 busy - trying 8083
    set "EXPO_PORT=8083"
  )
)
echo [mobile] Using port %EXPO_PORT%
set "RCT_METRO_PORT=%EXPO_PORT%"

REM ---------- Backend ----------
if not exist "backend\venv\pyvenv.cfg" (
    echo [backend] No valid venv found - creating venv...
    if exist "backend\venv" rmdir /s /q "backend\venv"
    python -m venv backend\venv
)
start "vIbeT Backend (uvicorn)" cmd /k "cd /d %~dp0backend && call venv\Scripts\activate.bat && pip install -r requirements.txt && python -m uvicorn app.main:app --reload --reload-dir app"

REM ---------- Mobile ----------
if not exist "mobile\node_modules" (
    echo [mobile] node_modules missing - running npm install first...
    start "vIbeT Mobile (npm install + expo)" cmd /k "cd /d %~dp0mobile && npm install --legacy-peer-deps && npx expo prebuild --clean && npx expo run:android --port %EXPO_PORT%"
) else (
    start "vIbeT Mobile (expo run:android)" cmd /k "cd /d %~dp0mobile && npx expo prebuild --clean && npx expo run:android --port %EXPO_PORT%"
)

echo.
echo Both processes started in their own windows.
echo Backend : http://127.0.0.1:8000/health
echo Mobile  : the emulator/device build will start shortly on port %EXPO_PORT%.
echo Close the windows (Ctrl+C) or close them to stop each process.
pause
