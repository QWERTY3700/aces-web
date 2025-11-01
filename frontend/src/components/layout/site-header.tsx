import Link from 'next/link';

import { Button } from '@/ui';

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between border-b bg-background px-6 py-4">
      <Link href="/" className="text-xl font-semibold">
        Monorepo
      </Link>
      <nav className="flex items-center gap-4">
        <Link className="text-sm text-muted-foreground transition hover:text-foreground" href="/">
          Home
        </Link>
        <Link
          className="text-sm text-muted-foreground transition hover:text-foreground"
          href="https://nextjs.org/docs"
          target="_blank"
          rel="noreferrer"
        >
          Docs
        </Link>
        <Button size="sm" variant="secondary">
          Sign in
        </Button>
      </nav>
    </header>
  );
}
