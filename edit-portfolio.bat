@echo off
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo Dang khoi dong trinh chinh sua local...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:4321/portfolio/edit"
npm run dev:edit
