# 🐳 Docker Usage Guide - AM Builders

## Quick Start Commands

### 1. **Easy Way (Using Helper Script)**
```bash
# Start all services
./docker-run.bat start

# Stop all services  
./docker-run.bat stop

# View logs
./docker-run.bat logs

# Rebuild everything
./docker-run.bat build

# Clean restart
./docker-run.bat restart
```

### 2. **Manual Docker Commands**
```bash
# Build images
docker-compose build

# Start all services
docker-compose --env-file .env.docker up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 🌐 Access URLs (After Starting)

- **Frontend Website**: http://localhost:3000 (or http://localhost:5173)
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Database**: localhost:5432

## 🔧 Services Overview

### **Frontend Container**
- **Port**: 3000 (mapped to 5173 internally)
- **Technology**: React/Vite
- **Auto-reload**: Enabled for development

### **Backend Container**  
- **Port**: 8000
- **Technology**: FastAPI + Python
- **Auto-reload**: Enabled for development
- **Database**: PostgreSQL connection

### **Database Container**
- **Port**: 5432
- **Type**: PostgreSQL 15
- **Credentials**: admin/admin123
- **Database Name**: am_builders

## 🔍 Troubleshooting

### Check Container Status
```bash
docker ps                    # List running containers
docker-compose ps           # List compose services
```

### View Logs for Debugging
```bash
docker-compose logs backend     # Backend logs
docker-compose logs frontend    # Frontend logs  
docker-compose logs database    # Database logs
```

### Restart Specific Service
```bash
docker-compose restart backend
docker-compose restart frontend
```

### Complete Clean Start
```bash
docker-compose down --volumes
docker-compose build --no-cache
docker-compose --env-file .env.docker up -d
```

## ⚡ Development Workflow

1. **Make code changes** in your local files
2. **Container auto-reloads** will pick up changes
3. **No need to rebuild** for code changes
4. **Rebuild only when** changing dependencies (package.json, requirements.txt)

## 🛡️ Security Notes

- Default credentials are set for development
- Change credentials in `.env.docker` for production
- Database data persists in Docker volumes
- Files in `.gitignore` won't be committed to git

## 🚨 Common Issues & Solutions

### Issue: Port already in use
**Solution**: Stop existing services first
```bash
docker-compose down
# or kill processes on ports 3000, 8000, 5432
```

### Issue: Permission denied
**Solution**: Run as administrator or check Docker permissions

### Issue: Container won't start
**Solution**: Check logs and rebuild
```bash
docker-compose logs [service-name]
docker-compose build --no-cache [service-name]
```

## 📊 Health Checks

All containers have health checks:
- **Frontend**: http://localhost:3000/
- **Backend**: http://localhost:8000/docs
- **Database**: PostgreSQL connection test

Check health status:
```bash
docker ps                    # Shows health status
docker-compose ps           # Compose service status
```