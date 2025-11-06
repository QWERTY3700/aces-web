# Monorepo

An npm workspaces monorepo containing backend and frontend applications.

## Workspace Structure

```
.
├── backend/          # NestJS backend application
└── frontend/         # Next.js frontend application (placeholder)
```

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

## Getting Started

### Installation

Install dependencies across all workspaces:

```bash
npm install
```

### Running the Backend

Start the NestJS development server:

```bash
npm run dev:backend
```

The backend will be available at `http://localhost:3000`

### Running the Frontend

Start the Next.js development server:

```bash
npm run dev:frontend
```

## Available Scripts

- `npm install` - Install dependencies across all workspaces
- `npm run dev:backend` - Start backend development server
- `npm run dev:frontend` - Start frontend development server
- `npm run lint` - Run linting across all packages
- `npm run lint:fix` - Fix linting issues across all packages
- `npm run format` - Format code across all packages
- `npm run format:check` - Check code formatting across all packages
- `npm run type-check` - Run type checking across all packages
- `npm run build` - Build all packages

## Backend

The backend is a NestJS application with:

- TypeScript strict mode enabled
- ESLint and Prettier for code quality
- Environment configuration with validation
- Global validation pipe
- CORS and Helmet security
- Path aliases for clean imports

### Backend Configuration

Environment variables are loaded from `.env` and `.env.local` files. See `backend/.env.example` for available options.

### Backend Folder Structure

```
backend/src/
├── config/          # Configuration modules
├── database/        # Database setup and migrations
├── modules/         # Feature modules
├── common/          # Shared utilities, filters, decorators
├── decorators/      # Custom decorators
├── filters/         # Exception filters
└── main.ts          # Application entry point
```

## Development

### Editor Configuration

The project includes an `.editorconfig` file to maintain consistent code style across different editors and IDEs.

### TypeScript Configuration

Base TypeScript configuration is in `tsconfig.base.json`. Individual packages extend this configuration.
