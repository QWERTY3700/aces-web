# Monorepo Project

A PNPM workspace monorepo containing frontend and backend applications.

## Tech Stack

### Frontend

- **Next.js 15** (React 19)
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend

- **NestJS**
- TypeScript
- Modular architecture

## Workspace Structure

```
.
├── frontend/          # Next.js 15 application
├── backend/           # NestJS application
├── package.json       # Root workspace configuration
└── pnpm-workspace.yaml
```

## Prerequisites

- Node.js >= 20.11.0
- PNPM >= 9.9.0

## Getting Started

### Installation

```bash
pnpm install
```

### Development

```bash
# Run all apps in development mode
pnpm dev

# Run specific app
cd frontend && pnpm dev
cd backend && pnpm dev
```

### Build

```bash
# Build all apps
pnpm build

# Build specific app
cd frontend && pnpm build
cd backend && pnpm build
```

### Linting

```bash
# Lint all apps
pnpm lint

# Lint specific app
cd frontend && pnpm lint
cd backend && pnpm lint
```

### Testing

```bash
# Test all apps
pnpm test

# Test specific app
cd frontend && pnpm test
cd backend && pnpm test
```

## Tooling

- **ESLint**: Linting with TypeScript support
- **Prettier**: Code formatting
- **Husky**: Git hooks
- **lint-staged**: Pre-commit linting
