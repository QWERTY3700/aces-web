# ACES Platform - Deployment Guide

This guide covers deploying the ACES platform to production environments.

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Database Setup](#database-setup)
4. [Deploying to Vercel (Frontend)](#deploying-to-vercel-frontend)
5. [Deploying to Render (Backend & Worker)](#deploying-to-render-backend--worker)
6. [Post-Deployment Steps](#post-deployment-steps)
7. [Meilisearch Setup](#meilisearch-setup)
8. [Payment Webhooks](#payment-webhooks)

## Overview

The ACES platform consists of three main services:
- **Frontend**: Next.js 15 application (deployed to Vercel)
- **Backend**: NestJS API (deployed to Render/Railway)
- **Worker**: Background job processor (deployed to Render/Railway)

## Prerequisites

- GitHub account with repository access
- Vercel account
- Render/Railway account
- PostgreSQL database (managed service recommended)
- Redis instance (managed service recommended)
- Meilisearch instance (managed service or Docker)
- Domain name (optional)

## Database Setup

### 1. Create PostgreSQL Database

Use a managed PostgreSQL service:
- **Render**: Create PostgreSQL instance in dashboard
- **Railway**: Add PostgreSQL plugin
- **AWS RDS**: Create PostgreSQL instance
- **Supabase**: Create new project

### 2. Run Migrations

After deploying the backend, run migrations:

```bash
# Using the backend container
docker exec -it aces-backend npm run migration:run

# Or manually via npm
cd apps/backend
npm run migration:run
```

### 3. Seed Initial Data (Optional)

```bash
cd apps/backend
npm run seed
```

## Deploying to Vercel (Frontend)

### Using Vercel Dashboard

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `apps/frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### Environment Variables

Add the following environment variables in Vercel:

```env
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_live_xxxx
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your-paypal-client-id
```

### Using Vercel CLI

```bash
cd apps/frontend
vercel login
vercel --prod
```

### Custom Domain

1. Go to your project settings in Vercel
2. Navigate to "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

## Deploying to Render (Backend & Worker)

### Backend Service

1. Go to [Render Dashboard](https://render.com/dashboard)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure service:
   - **Name**: aces-backend
   - **Environment**: Docker
   - **Dockerfile Path**: `apps/backend/Dockerfile`
   - **Docker Build Context**: `apps/backend`
   - **Plan**: Choose appropriate plan

### Environment Variables (Backend)

```env
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://user:pass@host:5432/aces_db
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
MEILI_HOST=https://your-meilisearch-host
MEILI_MASTER_KEY=your-meili-key
JWT_SECRET=your-jwt-secret-change-this
FRONTEND_URL=https://your-app.vercel.app
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
STRIPE_SECRET_KEY=sk_live_xxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxx
PAYPAL_CLIENT_ID=your-client-id
PAYPAL_CLIENT_SECRET=your-client-secret
PAYPAL_WEBHOOK_ID=your-webhook-id
PAYPAL_MODE=live
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your-sendgrid-api-key
SMTP_FROM=noreply@yourdomain.com
```

### Worker Service

1. Create another Web Service in Render
2. Configure similarly to backend:
   - **Name**: aces-worker
   - **Dockerfile Path**: `apps/worker/Dockerfile`
   - **Docker Build Context**: `apps/worker`

### Environment Variables (Worker)

Use the same environment variables as backend (except PORT and some API-specific ones).

### Deploy Hooks

Create deploy hooks for automated deployments:

1. Go to Settings → Deploy Hooks
2. Create hooks for backend and worker
3. Add to GitHub Secrets:
   - `RENDER_DEPLOY_HOOK_BACKEND`
   - `RENDER_DEPLOY_HOOK_WORKER`

## Post-Deployment Steps

### 1. Run Database Migrations

```bash
# SSH into your backend service or use Render shell
npm run migration:run
```

### 2. Verify Health Endpoints

```bash
# Check backend health
curl https://your-backend.onrender.com/api/health

# Expected response:
# {"status":"ok","timestamp":"2024-01-01T00:00:00.000Z","service":"ACES Backend"}
```

### 3. Test Queue System

Create a test user to verify queue and search integration:

```bash
curl -X POST https://your-backend.onrender.com/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User"}'
```

## Meilisearch Setup

### Option 1: Meilisearch Cloud

1. Sign up at [Meilisearch Cloud](https://www.meilisearch.com/cloud)
2. Create a new project
3. Get your host URL and master key
4. Add to environment variables

### Option 2: Self-Hosted

Deploy Meilisearch on Render/Railway:

```yaml
# render.yaml
services:
  - type: web
    name: aces-meilisearch
    env: docker
    image: getmeili/meilisearch:v1.5
    envVars:
      - key: MEILI_MASTER_KEY
        generateValue: true
      - key: MEILI_ENV
        value: production
```

### Indexing Jobs

Run initial indexing after deployment:

```bash
cd apps/backend
npm run typeorm migration:create -- -n InitialMeilisearchIndex
```

Create a migration to index existing data:

```typescript
// src/migrations/XXX-InitialMeilisearchIndex.ts
import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMeilisearchIndex1234567890 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Index existing users
    const users = await queryRunner.query('SELECT * FROM users');
    // Add indexing logic here
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove indexes
  }
}
```

## Payment Webhooks

### Stripe Webhooks

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
2. Click "Add endpoint"
3. Set URL: `https://your-backend.onrender.com/api/webhooks/stripe`
4. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Copy signing secret to `STRIPE_WEBHOOK_SECRET`

### PayPal Webhooks

1. Go to [PayPal Developer Dashboard](https://developer.paypal.com/dashboard)
2. Navigate to Apps & Credentials → Your App → Webhooks
3. Add webhook:
   - URL: `https://your-backend.onrender.com/api/webhooks/paypal`
   - Events: Select payment-related events
4. Copy webhook ID to `PAYPAL_WEBHOOK_ID`

## Monitoring & Logs

### Render Logs

```bash
# View logs in real-time
render logs -s aces-backend --tail

# View worker logs
render logs -s aces-worker --tail
```

### Vercel Logs

Access logs through Vercel dashboard or CLI:

```bash
vercel logs
```

## Troubleshooting

### Backend Not Connecting to Database

- Verify `DATABASE_URL` is correct
- Check database allows connections from Render IPs
- Ensure SSL mode is configured if required

### Redis Connection Issues

- Verify Redis host and port
- Check if password is required
- Ensure network allows connections

### Worker Not Processing Jobs

- Check worker logs for errors
- Verify Redis connection
- Ensure worker is running (not sleeping)

## Rollback

### Vercel

Vercel keeps all deployments:
1. Go to Deployments tab
2. Find previous successful deployment
3. Click "Promote to Production"

### Render

1. Go to service dashboard
2. Click "Manual Deploy"
3. Select previous commit

## Security Checklist

- [ ] All secrets are using strong, unique values
- [ ] Database has SSL/TLS enabled
- [ ] CORS is configured correctly
- [ ] Rate limiting is enabled
- [ ] Environment variables are not committed to git
- [ ] Webhook secrets are configured
- [ ] File upload limits are set
- [ ] API authentication is required where needed

## Support

For deployment issues:
- Check service status pages
- Review platform documentation
- Contact support teams
- Check community forums
