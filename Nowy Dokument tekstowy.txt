
@echo off
title START PROJEKTU

echo ==========================
echo    URUCHAMIANIE PROJEKTU
echo ==========================

start "BACKEND" cmd /k "cd /d "%~dp0backend" && npm run dev"

timeout /t 2 /nobreak >nul

start "FRONTEND" cmd /k "cd /d "%~dp0frontend\frontend" && npm run dev"

echo.
echo Backend i frontend zostaly uruchomione.
echo Aby je zatrzymac, zamknij ich okna lub uruchom stop.bat.
pause