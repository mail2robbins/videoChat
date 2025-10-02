@echo off
echo ========================================
echo VideoChat WebRTC - Network Setup
echo ========================================
echo.
echo This will configure your firewall and network settings.
echo.
echo Right-click this file and select "Run as Administrator"
echo.
pause

powershell -ExecutionPolicy Bypass -File "%~dp0setup-network.ps1"

echo.
pause
