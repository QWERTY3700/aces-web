import { NextResponse } from 'next/server';

interface ServiceHealth {
  name: 'postgres' | 'redis' | 'meilisearch' | 'cloudinary';
  status: 'healthy' | 'degraded' | 'offline';
  responseTime: number;
  message: string;
}

const baselineHealth: ServiceHealth[] = [
  {
    name: 'postgres',
    status: 'healthy',
    responseTime: 32,
    message: 'Primary database responding normally.',
  },
  {
    name: 'redis',
    status: 'healthy',
    responseTime: 18,
    message: 'Cache warm with healthy replication.',
  },
  {
    name: 'meilisearch',
    status: 'degraded',
    responseTime: 85,
    message: 'Sync delay detected. Index rebuild scheduled.',
  },
  {
    name: 'cloudinary',
    status: 'healthy',
    responseTime: 47,
    message: 'Media API operating within thresholds.',
  },
];

export async function GET() {
  const noise = Math.random() * 10;
  const services = baselineHealth.map((service) => ({
    ...service,
    responseTime: Math.max(10, Math.round(service.responseTime + noise - 5)),
  }));

  return NextResponse.json({
    updatedAt: new Date().toISOString(),
    services,
  });
}
