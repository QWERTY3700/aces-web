import { SiteHeader } from '@/components/layout';
import { Button } from '@/ui';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-8 p-24 text-center">
        <h1 className="text-4xl font-bold">Welcome to Monorepo</h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Next.js 15, React 19, Tailwind CSS, and shadcn/ui primitives are ready to go.
        </p>
        <div className="flex gap-4">
          <Button>Get Started</Button>
          <Button variant="secondary">Documentation</Button>
        </div>
      </main>
    </div>
  );
}
