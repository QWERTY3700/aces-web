'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';

export interface AdminNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface AdminShellProps {
  navItems: AdminNavItem[];
  children: ReactNode;
}

export function AdminShell({ navItems, children }: AdminShellProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { logout } = useAuth();

  const handleToggle = () => setIsOpen((prev) => !prev);
  const handleNavigate = () => setIsOpen(false);

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-72 border-r bg-background px-4 py-6 transition-transform lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold tracking-tight">ACES Admin</span>
          <button
            className="rounded-md p-2 lg:hidden"
            aria-label="Close navigation"
            onClick={handleToggle}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="mt-8 space-y-1" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleNavigate}
                className={cn(
                  'group flex items-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors',
                  isActive && 'bg-primary/10 text-primary'
                )}
              >
                <Icon className="mr-3 h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto pt-6">
          <Button variant="outline" className="w-full" onClick={logout}>
            Sign out
          </Button>
        </div>
      </aside>
      <div className="flex flex-1 flex-col lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background px-4">
          <button
            className="inline-flex items-center justify-center rounded-md border px-3 py-2 lg:hidden"
            onClick={handleToggle}
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
            aria-controls="admin-navigation"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm text-muted-foreground">Administrative Control Center</span>
        </header>
        <main className="flex-1 space-y-6 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
