@echo off
echo ========================================
echo  AI Professor Astra - n8n Agent Setup
echo ========================================
echo.

:: Check if n8n is installed
where n8n >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [1/2] Installing n8n globally...
    call npm install -g n8n
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Failed to install n8n
        pause
        exit /b 1
    )
) else (
    echo [1/2] n8n is already installed ✓
)

:: Set environment
set N8N_PORT=5678
set N8N_PROTOCOL=http
set N8N_HOST=localhost

echo [2/2] Starting n8n on port %N8N_PORT%...
echo.
echo  Access n8n editor at: http://localhost:%N8N_PORT%
echo  Import the workflow from: n8n/workflows/ai-professor-workflow.json
echo.
echo  Press Ctrl+C to stop n8n
echo ========================================
echo.

n8n start
