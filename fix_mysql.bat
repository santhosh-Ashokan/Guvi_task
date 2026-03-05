@echo off
echo Stopping conflicting MySQL services...
net stop MySQL80 /y
net stop MySQL /y
taskkill /F /IM mysqld.exe /T
echo.
echo Please go to XAMPP Control Panel and click START on MySQL.
pause
