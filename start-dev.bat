@echo off
setlocal
title vIbeT Launcher
cd /d "%~dp0"

echo ============================================
echo   vIbeT - Launching backend + mobile
echo ============================================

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
    start "vIbeT Mobile (npm install + expo)" cmd /k "cd /d %~dp0mobile && npm install --legacy-peer-deps && npx expo prebuild --clean && npx expo run:android"
) else (
    start "vIbeT Mobile (expo run:android)" cmd /k "cd /d %~dp0mobile && npx expo prebuild --clean && npx expo run:android"
)

echo.
echo Both processes started in their own windows.
echo Backend : http://127.0.0.1:8000/health
echo Mobile  : the emulator/device build will start shortly.
echo Close the windows (Ctrl+C) or close them to stop each process.
pause