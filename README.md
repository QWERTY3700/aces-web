# ACES Platform

**Advanced Customer Engagement Suite** - A full-stack platform for customer engagement with Next.js 15, NestJS, and modern DevOps practices.

## 🏗️ Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│   Next.js 15    │────▶│   NestJS API    │────▶│   PostgreSQL    │
│   Frontend      │     │   Backend       │     │   Database      │
│                 │     │                 │     │                 │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    │            │            │
            ┌───────▼──────┐ ┌──▼─────┐ ┌───▼──────────┐
            │              │ │        │ │              │
            │   Redis      │ │ Worker │ │ Meilisearch  │
            │   Cache      │ │ Queue  │ │ Search       │
            │              │ │        │ │              │
            └──────────────┘ └────────┘ └──────────────┘
```

### Services

- **Frontend**: Next.js 15 with App Router, standalone output, server components
- **Backend**: NestJS with TypeORM, JWT authentication, RESTful API
- **Worker**: Background job processing for emails and indexing
- **PostgreSQL**: Primary database with TypeORM migrations
- **Redis**: Caching and job queue management
- **Meilisearch**: Full-text search engine
- **Mailhog** (dev): Email testing during development
- **pgAdmin** (dev): Database management UI

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local development)
- Git

### Local Development Setup

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/aces-web.git
cd aces-web
```

2. **Copy environment variables**

```bash
cp .env.example .env
```

3. **Start all services with Docker Compose**

```bash
# Start in development mode with hot reload
docker compose up

# Or run in detached mode
docker compose up -d
```

4. **Access the services**

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api
- **API Health**: http://localhost:4000/api/health
- **Mailhog UI**: http://localhost:8025
- **pgAdmin**: http://localhost:5050
- **Meilisearch**: http://localhost:7700

### Development Profiles

The docker-compose configuration supports different profiles:

```bash
# Development with admin tools (default)
docker compose --profile dev up

# Production mode
BUILD_TARGET=runner docker compose up
```

## 📦 Project Structure

```
.
├── apps/
│   ├── frontend/          # Next.js 15 application
│   │   ├── app/          # App Router pages
│   │   ├── public/       # Static assets
│   │   ├── Dockerfile    # Multi-stage Docker build
│   │   └── next.config.js
│   │
│   ├── backend/          # NestJS API
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── users/    # User module
│   │   │   ├── queue/    # Queue service
│   │   │   └── search/   # Search service
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── worker/           # Background worker
│       ├── src/
│       │   └── index.ts
│       ├── Dockerfile
│       └── package.json
│
├── docs/
│   └── DEPLOYMENT.md     # Deployment guide
│
├── scripts/
│   ├── init-db.sql       # Database initialization
│   └── run-migrations.sh # Migration script
│
├── .github/
│   └── workflows/
│       ├── ci.yml               # Lint & test
│       ├── docker-build.yml     # Build Docker images
│       ├── deploy-vercel.yml    # Deploy frontend
│       └── deploy-render.yml    # Deploy backend
│
├── docker-compose.yml    # Local orchestration
├── .env.example         # Environment template
└── README.md
```

## 🔧 Development

### Running Individual Services

#### Frontend

```bash
cd apps/frontend
npm install
npm run dev
```

#### Backend

```bash
cd apps/backend
npm install
npm run start:dev
```

#### Worker

```bash
cd apps/worker
npm install
npm run dev
```

### Database Migrations

```bash
# Generate a new migration
cd apps/backend
npm run migration:generate -- -n MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

### Testing

We maintain comprehensive test coverage across all services with a target of 80% code coverage.

```bash
# Run all tests (unit + integration)
pnpm test

# Run tests for specific services
pnpm test:backend      # Backend unit & integration tests
pnpm test:frontend     # Frontend component tests
pnpm test:worker       # Worker unit tests
pnpm test:e2e         # End-to-end tests with Playwright

# Run tests with coverage reports
pnpm test:coverage

# Watch mode (useful during development)
cd apps/backend && pnpm test:watch
cd apps/frontend && pnpm test:watch

# Demonstrate error output with sample failing test
pnpm test:sample-failure
```

**📖 See [docs/TESTING.md](./docs/TESTING.md) for detailed testing documentation.**

### Linting

```bash
# Lint individual services
cd apps/frontend && npm run lint
cd apps/backend && npm run lint
cd apps/worker && npm run lint
```

## 🔐 Environment Variables

### Required Variables

See `.env.example` for a complete list. Key variables include:

#### Database
- `DATABASE_URL`: PostgreSQL connection string
- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`

#### Redis
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`

#### Meilisearch
- `MEILI_HOST`, `MEILI_MASTER_KEY`

#### Authentication
- `JWT_SECRET`: Secret key for JWT tokens
- `JWT_EXPIRES_IN`: Token expiration time

#### Email (Production)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`

#### Payment Processors
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`

#### Cloud Storage
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### Development vs Production

Development uses Mailhog for email testing. In production, configure a real SMTP service like SendGrid or AWS SES.

## 🚢 Deployment

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deployment Overview

1. **Frontend (Vercel)**
   - Connect GitHub repository
   - Set root directory to `apps/frontend`
   - Configure environment variables
   - Deploy

2. **Backend & Worker (Render/Railway)**
   - Create Docker-based services
   - Configure environment variables
   - Set up deploy hooks
   - Run migrations post-deployment

3. **Database & Services**
   - PostgreSQL (managed service)
   - Redis (managed service)
   - Meilisearch (Cloud or self-hosted)

### GitHub Actions Workflows

- **CI**: Runs on PRs - lints and tests all services
- **Docker Build**: Builds and pushes images to GitHub Container Registry
- **Deploy Vercel**: Deploys frontend to Vercel on main branch
- **Deploy Render**: Triggers backend/worker deployment on main branch

### Required GitHub Secrets

```
VERCEL_TOKEN
NEXT_PUBLIC_API_URL
RENDER_DEPLOY_HOOK_BACKEND
RENDER_DEPLOY_HOOK_WORKER
DATABASE_URL
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
# ... see DEPLOYMENT.md for complete list
```

## 📚 API Reference

### Health Check

```bash
GET /api/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "ACES Backend"
}
```

### Users API

```bash
# Get all users
GET /api/users

# Get single user
GET /api/users/:id

# Create user
POST /api/users
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe"
}

# Update user
PATCH /api/users/:id
Content-Type: application/json

{
  "name": "Jane Doe"
}

# Delete user
DELETE /api/users/:id
```

## 🛠️ Maintenance Tasks

### Database Backup

```bash
# Using Docker
docker exec aces-postgres pg_dump -U aces_user aces_db > backup.sql

# Restore
docker exec -i aces-postgres psql -U aces_user aces_db < backup.sql
```

### Meilisearch Reindexing

```bash
# Connect to backend container
docker exec -it aces-backend sh

# Run indexing job
npm run seed
```

### Clear Redis Cache

```bash
docker exec -it aces-redis redis-cli -a redis_password FLUSHALL
```

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f worker
docker compose logs -f frontend
```

## 🐛 Troubleshooting

### Docker Issues

**Services won't start**
```bash
# Clean up and rebuild
docker compose down -v
docker compose build --no-cache
docker compose up
```

**Port already in use**
```bash
# Change ports in .env file or stop conflicting services
sudo lsof -i :3000  # Find process using port
kill -9 <PID>       # Stop process
```

### Database Connection Issues

```bash
# Check database is running
docker compose ps postgres

# Check logs
docker compose logs postgres

# Verify connection string
docker exec -it aces-backend sh
node -e "console.log(process.env.DATABASE_URL)"
```

### Redis Connection Issues

```bash
# Test Redis connection
docker exec -it aces-redis redis-cli -a redis_password ping
# Should return: PONG
```

### Build Failures

```bash
# Clear node_modules and reinstall
rm -rf apps/*/node_modules
docker compose build --no-cache
```

## 🤝 Contributing

### Development Workflow

1. Create a feature branch
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make changes and test locally
   ```bash
   docker compose up
   ```

3. Run linting and tests
   ```bash
   cd apps/backend && npm run lint && npm test
   cd apps/frontend && npm run lint && npm test
   ```

4. Commit with descriptive messages
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

5. Push and create PR
   ```bash
   git push origin feature/your-feature-name
   ```

### Commit Message Convention

Follow conventional commits:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test updates
- `chore:` Build/tooling changes

### Code Style

- TypeScript for all code
- ESLint + Prettier for formatting
- Meaningful variable names
- Add comments for complex logic
- Write tests for new features

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

- **Documentation**: See [docs/](./docs/) folder
- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Email**: support@aces.local

## 🎯 Roadmap

- [ ] Authentication & Authorization
- [ ] Role-based access control
- [ ] Real-time notifications
- [ ] Advanced analytics dashboard
- [ ] Mobile app integration
- [ ] Multi-tenancy support
- [ ] Advanced reporting

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- NestJS team for the robust backend framework
- All open-source contributors

---

Built with ❤️ by the ACES Team
