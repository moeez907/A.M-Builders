# AM Builders Backend (FastAPI + PostgreSQL)

FastAPI backend powering admin chat, project/media management, testimonials, FAQs, services and authentication (JWT). Designed to pair with the React frontend in this repository.

## Features
* JWT-based admin auth (hashed passwords; no plaintext storage)
* Projects CRUD + media upload (images/videos)
* Delete/replace media (single / bulk)
* User messages + quote requests
* FAQs, Services, Testimonials modules
* WebSocket real-time chat (admin <-> user) with multi-admin sockets & notification flow
* Startup admin seeding (only if DB empty and env credentials provided)

## Directory Structure
* `main.py` – App entrypoint & CORS + startup seeding
* `database.py` – Async SQLAlchemy engine (env-only configuration)
* `models.py` – SQLAlchemy models
* `schemas.py` – Pydantic request/response models
* `crud.py` – DB operations
* `auth.py` – Password hashing + JWT create/verify
* `routers/` – Modular API routes (`admin`, `projects`, `messages`, `testimonials`, `services`, `faq`, chat routes)
* `media/` – Uploaded files (development only; move to S3 in production)

## Environment Variables
Defined in `.env` (see `.env.example`). All security-critical ones MUST be set in production.

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Async SQLAlchemy URL (`postgresql+asyncpg://user:pass@host:5432/db`) |
| `SECRET_KEY` | Yes | Long random string used for JWT signing |
| `ALGORITHM` | Optional (default HS256) | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Optional (default 60) | Token TTL |
| `ADMIN_USERNAME` | Optional | Used only once to seed initial admin if no admins exist |
| `ADMIN_PASSWORD` | Optional | Paired with username above; remove/rotate after first run |
| `CORS_ALLOW_ORIGINS` | Optional | Comma list of allowed origins (no `*` when credentials) |
| `SQLALCHEMY_ECHO` | Optional | Set `true` to log SQL (dev only) |

## Security Hardening
1. No hardcoded DB credentials in code (must supply `DATABASE_URL`).
2. Passwords hashed with bcrypt via Passlib.
3. Admin bootstrap only if table empty; warns if weak password.
4. Avoid `*` origin with credentials; configure `CORS_ALLOW_ORIGINS` explicitly.
5. Rotate `SECRET_KEY` on compromise. Invalidate tokens by changing the key.
6. Do NOT store media long-term on container filesystem—use S3 bucket and serve via CloudFront (future step).
7. Add HTTPS (Nginx + Certbot) in production.

## Local Development (Bare Metal)
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
cp .env.example .env  # then edit values
uvicorn main:app --reload
```
Visit: http://localhost:8000/docs

## Docker (Local)
```bash
docker compose up -d --build backend
```
Backend: http://localhost:8000/docs

## Authentication Flow
POST `/auth/token` (form data: username, password) → returns `access_token` (Bearer). Use header:
```
Authorization: Bearer <token>
```

## WebSocket Endpoints (Simplified)
* User: `/api/chat/ws/chat/{session_id}`
* Admin: `/api/chat/ws/admin/{admin_id}`

## Production Deployment (Simple EC2 + Docker Compose)
1. Launch Ubuntu EC2 (open ports 22, 80 initially; 443 later).
2. Install Docker + Compose.
3. Clone repo & create `.env` with real values.
4. (Optional) Use RDS PostgreSQL → set `DATABASE_URL` accordingly.
5. `docker compose up -d --build backend frontend` (or build frontend separately + serve via Nginx).
6. Add Nginx reverse proxy for HTTPS + static frontend.
7. Remove dev-only open ports (5173, 8000 public) after proxy in place.

## Upgrading / Redeploy
```bash
git pull
docker compose build backend
docker compose up -d backend
```

## Common Issues
| Issue | Cause | Fix |
|-------|-------|-----|
| 401 login | Wrong creds / admin not seeded | Set `ADMIN_USERNAME` & `ADMIN_PASSWORD` on first run |
| CORS blocked | Origin not in allowed list | Set `CORS_ALLOW_ORIGINS` env |
| Chat disconnects | Missing keepalive in client | Ensure current frontend version with ping/backoff |
| No media after restart | Stored only in container | Mount volume or migrate to S3 |

## Future Enhancements (Suggested)
* Move media to S3 (signed URLs)
* Redis for chat session state
* CI/CD (GitHub Actions → ECS or EC2)
* Rate limiting & audit logging

## License
Private/Proprietary (adjust as needed).

---
For deployment scripts or CI examples, see root project (add later). Reach out before production changes to avoid downtime.
