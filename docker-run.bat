@echo off
echo 🐳 AM Builders Docker Management Script
echo.

if "%1"=="start" goto start
if "%1"=="stop" goto stop
if "%1"=="build" goto build
if "%1"=="logs" goto logs
if "%1"=="clean" goto clean
if "%1"=="restart" goto restart
goto help

:start
echo 🚀 Starting AM Builders with Docker...
docker-compose --env-file .env.docker up -d
echo.
echo ✅ AM Builders is starting up!
echo 🌐 Frontend: http://localhost:5173
echo 🔐 Backend API: http://localhost:8000
echo 📊 API Docs: http://localhost:8000/docs
goto end

:stop
echo ⏹️  Stopping AM Builders containers...
docker-compose down
echo ✅ Containers stopped successfully!
goto end

:build
echo 🔨 Building Docker images...
docker-compose build --no-cache
echo ✅ Build completed!
goto end

:restart
echo 🔄 Restarting AM Builders...
docker-compose down
docker-compose --env-file .env.docker up -d
echo ✅ Restart completed!
goto end

:logs
echo 📋 Showing container logs...
if "%2"=="" (
    docker-compose logs -f
) else (
    docker-compose logs -f %2
)
goto end

:clean
echo 🧹 Cleaning up Docker resources...
docker-compose down --volumes --rmi local
docker system prune -f
echo ✅ Cleanup completed!
goto end

:help
echo Usage: docker-run.bat [command]
echo.
echo Commands:
echo   start    - Start all containers
echo   stop     - Stop all containers  
echo   build    - Build Docker images
echo   restart  - Restart all containers
echo   logs     - Show container logs (logs [service] for specific service)
echo   clean    - Remove all containers, volumes and images
echo.
echo Examples:
echo   docker-run.bat start
echo   docker-run.bat logs backend
echo   docker-run.bat clean

:end