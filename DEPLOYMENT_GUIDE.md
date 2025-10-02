# 🌍 Cross-Platform Deployment Guide

## Quick Setup on Any Platform

### Prerequisites
- Docker & Docker Compose installed
- Git installed

### One-Command Setup

#### On Ubuntu/Linux:
```bash
git clone https://github.com/yourusername/am_builders.git
cd am_builders
chmod +x docker-run.sh
./docker-run.sh build && ./docker-run.sh start
```

#### On Windows:
```bash
git clone https://github.com/yourusername/am_builders.git
cd am_builders
./docker-run.bat build
./docker-run.bat start
```

#### On macOS:
```bash
git clone https://github.com/yourusername/am_builders.git
cd am_builders
chmod +x docker-run.sh
./docker-run.sh build && ./docker-run.sh start
```

## 🎯 What Gets Downloaded from GitHub

### Essential Files for Docker Setup:
- ✅ `docker-compose.yml` - Service orchestration
- ✅ `backend/Dockerfile` - Backend container config
- ✅ `frontend/Dockerfile` - Frontend container config
- ✅ `backend/requirements.txt` - Python dependencies
- ✅ `frontend/package.json` - Node.js dependencies
- ✅ `.env.docker` - Environment variables
- ✅ `docker-run.sh` - Linux/Mac script
- ✅ `docker-run.bat` - Windows script
- ✅ All source code files

### Protected Files (.gitignore):
- ❌ `.env` - Local environment (not uploaded)
- ❌ `backend/.venv/` - Virtual environment
- ❌ `frontend/node_modules/` - Dependencies
- ❌ Database files
- ❌ Upload directories

## 🚀 Platform-Independent Features

### Same URLs Everywhere:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

### Same Commands Work:
- **Build**: `docker compose build`
- **Start**: `docker compose --env-file .env.docker up -d`
- **Stop**: `docker compose down`
- **Logs**: `docker compose logs -f`

### Auto-Setup Features:
- ✅ Database automatically created
- ✅ Admin user auto-created (admin/admin123)
- ✅ All dependencies installed in containers
- ✅ Cross-platform networking
- ✅ Data persistence with volumes

## 🔧 Production Deployment

### Any Cloud Platform:
```bash
# AWS, Google Cloud, Azure, DigitalOcean, etc.
git clone https://github.com/yourusername/am_builders.git
cd am_builders

# Update production credentials
nano .env.docker

# Deploy
docker compose --env-file .env.docker up -d
```

### VPS/Dedicated Server:
```bash
# Ubuntu/CentOS/Debian server
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

git clone https://github.com/yourusername/am_builders.git
cd am_builders
docker compose --env-file .env.docker up -d
```

## 🎯 Benefits

### Developer Experience:
- **No local environment setup needed**
- **Same behavior everywhere**
- **One command deployment**
- **Instant project sharing**

### Production Ready:
- **Scalable containers**
- **Environment isolation**
- **Easy backup/restore**
- **Load balancer compatible**

## 🛡️ Security Notes

### For Production:
1. Change default passwords in `.env.docker`
2. Use proper SSL certificates
3. Configure firewall rules
4. Set up monitoring
5. Regular backups

### Repository Security:
- ✅ Sensitive files in `.gitignore`
- ✅ Environment variables separate
- ✅ No hardcoded credentials in code
- ✅ Docker secrets for production

## 📋 Troubleshooting

### Common Issues:
```bash
# Port conflicts
sudo netstat -tulpn | grep :8000
sudo netstat -tulpn | grep :5173

# Permission issues
sudo chown -R $USER:$USER ./am_builders

# Docker issues
sudo systemctl restart docker
docker system prune -f
```

### Health Checks:
```bash
# Check all containers
docker compose ps

# Check specific service
docker compose logs frontend
docker compose logs backend

# Test connectivity
curl http://localhost:8000/docs
curl http://localhost:5173
```