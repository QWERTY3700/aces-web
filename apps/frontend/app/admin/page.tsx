'use client';

import useSWR from 'swr';
import {
  CalendarIcon,
  UsersIcon,
  HeartHandshakeIcon,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency, formatNumber } from '@/lib/utils';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function AdminDashboard() {
  const { data: stats, error: statsError } = useSWR('/api/admin/stats', fetcher);
  const { data: health, error: healthError } = useSWR('/api/health', fetcher, {
    refreshInterval: 30000,
  });
  const { data: moderation, error: moderationError } = useSWR('/api/admin/moderation', fetcher);

  if (statsError || healthError || moderationError) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-destructive/50 bg-destructive/10 p-6">
        <p className="text-destructive">Unable to load dashboard data</p>
      </div>
    );
  }

  if (!stats || !health || !moderation) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  const { summary, charts } = stats;

  const pendingContactMessages = moderation.contactMessages.filter(
    (item: { status: string }) => item.status === 'pending'
  ).length;
  const pendingApplications = moderation.volunteerApplications.filter(
    (item: { status: string }) => item.status === 'pending'
  ).length;
  const pendingSubmissions = moderation.routeSubmissions.filter((item: { status: string }) => item.status === 'pending').length;

  const totalPending = pendingContactMessages + pendingApplications + pendingSubmissions;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Monitor real-time activity, analytics, moderation queues, and system health.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Event Registrations</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(summary.events.totalRegistrations)}</div>
            <p className="text-xs text-muted-foreground">
              {summary.events.live} active event{summary.events.live !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Volunteers</CardTitle>
            <UsersIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(summary.volunteers.active)}</div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(summary.volunteers.hoursLast30Days)} hours (last 30 days)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Donation Total</CardTitle>
            <HeartHandshakeIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.donations.totalAmount)}</div>
            <p className="text-xs text-muted-foreground">
              {summary.donations.completed} completed donation{summary.donations.completed !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Registration Trend</CardTitle>
            <CardDescription>Event registrations over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={charts.registrations}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="registrations" stroke="#3b82f6" fill="#bfdbfe" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Donations Over Time</CardTitle>
            <CardDescription>Cumulative donation totals by month</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={charts.donations}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="total" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Moderation Queue</CardTitle>
            <CardDescription>Pending items requiring review</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm font-medium">Contact Messages</span>
              </div>
              <Badge variant={pendingContactMessages > 0 ? 'warning' : 'secondary'}>
                {pendingContactMessages} pending
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm font-medium">Volunteer Applications</span>
              </div>
              <Badge variant={pendingApplications > 0 ? 'warning' : 'secondary'}>
                {pendingApplications} pending
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm font-medium">Route Submissions</span>
              </div>
              <Badge variant={pendingSubmissions > 0 ? 'warning' : 'secondary'}>
                {pendingSubmissions} pending
              </Badge>
            </div>
            {totalPending > 0 && (
              <p className="text-sm text-muted-foreground">
                {totalPending} item{totalPending !== 1 ? 's' : ''} require{totalPending === 1 ? 's' : ''} attention
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
            <CardDescription>Service status and performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {health.services.map((service: { name: string; status: string; responseTime: number; message: string }) => (
              <div key={service.name} className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  {service.status === 'healthy' && (
                    <CheckCircle className="h-5 w-5 text-green-500" aria-hidden="true" />
                  )}
                  {service.status === 'degraded' && (
                    <AlertCircle className="h-5 w-5 text-yellow-500" aria-hidden="true" />
                  )}
                  {service.status === 'offline' && <XCircle className="h-5 w-5 text-red-500" aria-hidden="true" />}
                  <div>
                    <p className="text-sm font-medium capitalize">{service.name}</p>
                    <p className="text-xs text-muted-foreground">{service.message}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{service.responseTime}ms</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
