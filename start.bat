@echo off
chcp 65001 >nul

echo Starting backend...
cd /d "%~dp0backend"
start "Backend" cmd /c "python -m uvicorn main:app --host 0.0.0.0 --port 8000"
timeout /t 3 /nobreak >nul

echo Starting frontend...
cd /d "%~dp0frontend"
start "Frontend" cmd /c "npm run dev"

echo.
echo Services started!
echo Frontend: http://localhost:5173
echo Backend: http://localhost:8000
echo.
echo Press any key to stop all services...
pause >nul

echo Stopping services...
taskkill /FI "WINDOWTITLE eq Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Frontend*" /F >nul 2>&1
echo Done!
