@echo off
echo 🎉 Updating Family Memory Game... 🎉
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed.
    echo.
    echo 📥 To install Node.js:
    echo    1. Go to https://nodejs.org/
    echo    2. Download and install the LTS version
    echo    3. Restart this batch file
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js found! Generating game data...
echo.

REM Run the generation script
node generate-html-data.js

if %errorlevel% equ 0 (
    echo.
    echo 🎯 Game updated successfully!
    echo 🌐 You can now double-click index.html to play
    echo.
    echo 💡 To add new family members:
    echo    1. Create a new folder in the images/ directory
    echo    2. Add photos to that folder
    echo    3. Run this batch file again
    echo.
) else (
    echo.
    echo ❌ Error updating game. Please check the error messages above.
    echo.
)

pause 