import { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminShell, AdminNavItem } from '@/components/admin/admin-shell';
import {
  HomeIcon,
  CalendarIcon,
  NewspaperIcon,
  MapIcon,
  UsersIcon,
  HeartHandshakeIcon,
  SettingsIcon,
} from 'lucide-react';

const navItems: AdminNavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: HomeIcon },
  { label: 'Events', href: '/admin/events', icon: CalendarIcon },
  { label: 'News', href: '/admin/news', icon: NewspaperIcon },
  { label: 'Routes', href: '/admin/routes', icon: MapIcon },
  { label: 'Volunteers', href: '/admin/volunteers', icon: UsersIcon },
  { label: 'Donations', href: '/admin/donations', icon: HeartHandshakeIcon },
  { label: 'Settings', href: '/admin/settings', icon: SettingsIcon },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = cookies();
  const role = cookieStore.get('user_role')?.value;

  if (role !== 'admin') {
    redirect('/auth');
  }

  return <AdminShell navItems={navItems}>{children}</AdminShell>;
}
