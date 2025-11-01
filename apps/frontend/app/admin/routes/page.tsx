import { listResource } from '@/lib/admin-data-store';
import { RoutesResource } from '@/components/admin/routes-resource';

export const dynamic = 'force-dynamic';

export default async function RoutesAdminPage() {
  const routes = listResource('routes');
  return <RoutesResource initialRoutes={routes} />;
}
