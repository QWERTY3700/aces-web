# Backend

NestJS backend application with modular architecture.

## Structure

```
src/
├── config/          # Configuration files
├── modules/         # Feature modules
├── common/          # Shared utilities and constants
├── app.module.ts    # Root application module
└── main.ts          # Application entry point
```

## Available Scripts

- `pnpm dev` - Start development server with watch mode
- `pnpm build` - Build the application
- `pnpm start` - Start the production server
- `pnpm lint` - Run ESLint
- `pnpm test` - Run tests

## Environment Variables

- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment mode (default: development)
