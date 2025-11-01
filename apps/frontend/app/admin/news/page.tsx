import { listResource } from '@/lib/admin-data-store';
import { NewsResource } from '@/components/admin/news-resource';

export const dynamic = 'force-dynamic';

export default async function NewsAdminPage() {
  const news = listResource('news');
  return <NewsResource initialNews={news} />;
}
