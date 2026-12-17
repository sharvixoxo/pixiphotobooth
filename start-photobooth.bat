@echo off
title PURI-PIXEL '98 Photobooth Server
cd /d "%~dp0"
echo Starting PURI-PIXEL '98 on http://localhost:8000 ...
start "" "http://localhost:8000"
python -m http.server 8000
pause
