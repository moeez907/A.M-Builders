#!/bin/bash

echo "🐳 AM Builders Docker Management Script (Ubuntu/Linux)"
echo

case "$1" in
    start)
        echo "🚀 Starting AM Builders with Docker..."
        docker compose --env-file .env.docker up -d
        echo
        echo "✅ AM Builders is starting up!"
        echo "🌐 Frontend: http://localhost:3000"
        echo "🔐 Backend API: http://localhost:8000"
        echo "📊 API Docs: http://localhost:8000/docs"
        ;;
    stop)
        echo "⏹️  Stopping AM Builders containers..."
        docker compose down
        echo "✅ Containers stopped successfully!"
        ;;
    build)
        echo "🔨 Building Docker images..."
        docker compose build --no-cache
        echo "✅ Build completed!"
        ;;
    restart)
        echo "🔄 Restarting AM Builders..."
        docker compose down
        docker compose --env-file .env.docker up -d
        echo "✅ Restart completed!"
        ;;
    logs)
        echo "📋 Showing container logs..."
        if [ -z "$2" ]; then
            docker compose logs -f
        else
            docker compose logs -f "$2"
        fi
        ;;
    clean)
        echo "🧹 Cleaning up Docker resources..."
        docker compose down --volumes --rmi local
        docker system prune -f
        echo "✅ Cleanup completed!"
        ;;
    status)
        echo "📊 Container Status:"
        docker compose ps
        echo
        echo "🔍 Docker Status:"
        docker ps
        ;;
    *)
        echo "Usage: ./docker-run.sh [command]"
        echo
        echo "Commands:"
        echo "  start    - Start all containers"
        echo "  stop     - Stop all containers"
        echo "  build    - Build Docker images"
        echo "  restart  - Restart all containers"
        echo "  logs     - Show container logs (logs [service] for specific)"
        echo "  clean    - Remove all containers, volumes and images"
        echo "  status   - Show container status"
        echo
        echo "Examples:"
        echo "  ./docker-run.sh start"
        echo "  ./docker-run.sh logs backend"
        echo "  ./docker-run.sh status"
        ;;
esac