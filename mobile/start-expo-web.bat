@echo off
cd /d "%~dp0"
echo Starting Expo for web preview...
echo Press 'w' to open web, 'r' to restart, 'm' to open menu
npx expo start --web
