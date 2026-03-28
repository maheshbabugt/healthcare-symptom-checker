@echo off
set PROJECT_ROOT=%~dp0..
cd /d "%PROJECT_ROOT%"

if not exist node_modules (
  echo Installing dependencies...
  call npm install
)

echo Starting Healthcare Symptom Checker...
call npm start
