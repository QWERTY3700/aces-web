# Frontend

Next.js 15 application with React 19, Tailwind CSS, and shadcn/ui integration.

## Structure

```
src/
├── app/             # Next.js 15 App Router pages
├── components/      # React components
├── lib/             # Utility functions
└── ui/              # UI primitives (shadcn/ui compatible)
```

## Available Scripts

- `pnpm dev` - Start development server (port 3000)
- `pnpm build` - Build the application
- `pnpm start` - Start the production server
- `pnpm lint` - Run ESLint
- `pnpm test` - Run tests
- `pnpm shadcn` - Run shadcn/ui CLI to add components

## Adding shadcn/ui Components

Use the shadcn CLI wrapper script:

```bash
pnpm shadcn add button
pnpm shadcn add card
```

Components will be added to `src/ui/` directory.

## Styling

This project uses Tailwind CSS with a custom configuration supporting shadcn/ui's design system. CSS variables are defined in `src/app/globals.css` for theming.
