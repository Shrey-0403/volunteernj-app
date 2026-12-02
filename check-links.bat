@echo off
echo Starting link verification...
echo This will check all website URLs in your opportunities file
echo.
pause
node verify-links.js
echo.
echo Verification complete! Check the report above and link-verification-report.json
pause