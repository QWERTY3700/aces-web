import { listResource } from '@/lib/admin-data-store';
import { EventsResource } from '@/components/admin/events-resource';

export const dynamic = 'force-dynamic';

export default async function EventsAdminPage() {
  const events = listResource('events');
  return <EventsResource initialEvents={events} />;
}
