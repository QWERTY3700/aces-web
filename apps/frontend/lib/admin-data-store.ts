import { randomUUID } from 'node:crypto';

export type EventStatus = 'draft' | 'scheduled' | 'live' | 'completed' | 'archived';
export type NewsStatus = 'draft' | 'review' | 'published' | 'archived';
export type RouteStatus = 'pending' | 'active' | 'inactive';
export type VolunteerStatus = 'pending' | 'active' | 'inactive';
export type DonationStatus = 'pledged' | 'processing' | 'completed' | 'refunded';
export type ModerationStatus = 'pending' | 'approved' | 'declined';

export interface EventRecord {
  id: string;
  name: string;
  category: 'Community' | 'Fundraising' | 'Training';
  location: string;
  date: string;
  capacity: number;
  registrations: number;
  status: EventStatus;
  isFeatured: boolean;
  coordinator: string;
}

export interface NewsRecord {
  id: string;
  title: string;
  author: string;
  category: 'Announcement' | 'Impact' | 'Volunteer Spotlight';
  publishedAt: string;
  status: NewsStatus;
  locale: string;
}

export interface RouteRecord {
  id: string;
  name: string;
  region: string;
  distanceKm: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  status: RouteStatus;
  lastReviewedAt: string;
}

export interface VolunteerRecord {
  id: string;
  fullName: string;
  email: string;
  role: 'Coordinator' | 'Guide' | 'Support';
  status: VolunteerStatus;
  hoursLast30Days: number;
  joinedAt: string;
}

export interface DonationRecord {
  id: string;
  donorName: string;
  amount: number;
  method: 'Credit Card' | 'Bank Transfer' | 'Cash';
  status: DonationStatus;
  receivedAt: string;
  campaign: string;
}

export interface ModerationEntry {
  id: string;
  submittedAt: string;
  name: string;
  email?: string;
  payload: string;
  status: ModerationStatus;
}

export interface AdminSettings {
  allowWaitlists: boolean;
  autoApproveVolunteers: boolean;
  donationGoal: number;
  weeklyDigest: boolean;
  featuredEventId: string | null;
  supportEmail: string;
}

export interface AnalyticsSnapshot {
  id: string;
  label: string;
  eventRegistrations: number;
  volunteerCount: number;
  donationTotal: number;
}

type ResourceKey = 'events' | 'news' | 'routes' | 'volunteers' | 'donations';

interface AdminStore {
  events: EventRecord[];
  news: NewsRecord[];
  routes: RouteRecord[];
  volunteers: VolunteerRecord[];
  donations: DonationRecord[];
  moderation: {
    contactMessages: ModerationEntry[];
    volunteerApplications: ModerationEntry[];
    routeSubmissions: ModerationEntry[];
  };
  settings: AdminSettings;
  analyticsHistory: AnalyticsSnapshot[];
}

const baseNow = new Date('2024-11-01T10:00:00.000Z');

function daysAgo(days: number) {
  const d = new Date(baseNow);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function monthsAgo(months: number) {
  const d = new Date(baseNow);
  d.setMonth(d.getMonth() - months);
  return d.toISOString();
}

const defaultStore: AdminStore = {
  events: [
    {
      id: randomUUID(),
      name: 'Winter Warmth Drive',
      category: 'Fundraising',
      location: 'Seattle, WA',
      date: monthsAgo(-1),
      capacity: 250,
      registrations: 198,
      status: 'live',
      isFeatured: true,
      coordinator: 'Amelia Stone',
    },
    {
      id: randomUUID(),
      name: 'Community Clean-Up',
      category: 'Community',
      location: 'Portland, OR',
      date: monthsAgo(0),
      capacity: 120,
      registrations: 104,
      status: 'scheduled',
      isFeatured: false,
      coordinator: 'David Kim',
    },
    {
      id: randomUUID(),
      name: 'Volunteer Leadership Workshop',
      category: 'Training',
      location: 'Remote',
      date: monthsAgo(-2),
      capacity: 150,
      registrations: 132,
      status: 'completed',
      isFeatured: false,
      coordinator: 'Priya Patel',
    },
  ],
  news: [
    {
      id: randomUUID(),
      title: 'Quarterly Impact Highlights',
      author: 'Communications Team',
      category: 'Impact',
      publishedAt: daysAgo(5),
      status: 'published',
      locale: 'en-US',
    },
    {
      id: randomUUID(),
      title: 'Volunteer Appreciation Spotlight',
      author: 'Volunteer Office',
      category: 'Volunteer Spotlight',
      publishedAt: daysAgo(14),
      status: 'review',
      locale: 'en-US',
    },
    {
      id: randomUUID(),
      title: 'New Trail Routes Announced',
      author: 'Operations Team',
      category: 'Announcement',
      publishedAt: daysAgo(20),
      status: 'draft',
      locale: 'en-US',
    },
  ],
  routes: [
    {
      id: randomUUID(),
      name: 'Cedar Grove Loop',
      region: 'North Cascades',
      distanceKm: 12.4,
      difficulty: 'Intermediate',
      status: 'active',
      lastReviewedAt: daysAgo(7),
    },
    {
      id: randomUUID(),
      name: 'Riverfront Heritage Walk',
      region: 'Columbia River',
      distanceKm: 5.2,
      difficulty: 'Beginner',
      status: 'pending',
      lastReviewedAt: daysAgo(30),
    },
    {
      id: randomUUID(),
      name: 'Summit Ridge Challenge',
      region: 'Mount Hood',
      distanceKm: 18.6,
      difficulty: 'Advanced',
      status: 'inactive',
      lastReviewedAt: daysAgo(60),
    },
  ],
  volunteers: [
    {
      id: randomUUID(),
      fullName: 'Jordan Miles',
      email: 'jordan.miles@example.org',
      role: 'Coordinator',
      status: 'active',
      hoursLast30Days: 42,
      joinedAt: monthsAgo(8),
    },
    {
      id: randomUUID(),
      fullName: 'Lena Ortiz',
      email: 'lena.ortiz@example.org',
      role: 'Guide',
      status: 'active',
      hoursLast30Days: 28,
      joinedAt: monthsAgo(3),
    },
    {
      id: randomUUID(),
      fullName: 'Marcus Green',
      email: 'marcus.green@example.org',
      role: 'Support',
      status: 'inactive',
      hoursLast30Days: 4,
      joinedAt: monthsAgo(14),
    },
  ],
  donations: [
    {
      id: randomUUID(),
      donorName: 'Cascade Foundation',
      amount: 12500,
      method: 'Bank Transfer',
      status: 'completed',
      receivedAt: daysAgo(12),
      campaign: 'Winter Warmth',
    },
    {
      id: randomUUID(),
      donorName: 'Evergreen Analytics',
      amount: 3200,
      method: 'Credit Card',
      status: 'processing',
      receivedAt: daysAgo(2),
      campaign: 'Community Clean-Up',
    },
    {
      id: randomUUID(),
      donorName: 'Anonymous',
      amount: 500,
      method: 'Cash',
      status: 'completed',
      receivedAt: daysAgo(8),
      campaign: 'Volunteer Training',
    },
  ],
  moderation: {
    contactMessages: [
      {
        id: randomUUID(),
        submittedAt: daysAgo(1),
        name: 'Emily Chen',
        email: 'emily.chen@example.com',
        payload: 'I would love to coordinate a youth outreach program next month.',
        status: 'pending',
      },
      {
        id: randomUUID(),
        submittedAt: daysAgo(4),
        name: 'Greg Thomas',
        email: 'greg.thomas@example.com',
        payload: 'Requesting information about accessible routes for seniors.',
        status: 'approved',
      },
    ],
    volunteerApplications: [
      {
        id: randomUUID(),
        submittedAt: daysAgo(3),
        name: 'Sasha Rivera',
        email: 'sasha.rivera@example.org',
        payload: 'Experienced in first aid and trail support. Available weekends.',
        status: 'pending',
      },
      {
        id: randomUUID(),
        submittedAt: daysAgo(6),
        name: 'Ahmed Khan',
        email: 'ahmed.khan@example.org',
        payload: 'Bilingual guide interested in leading cultural heritage walks.',
        status: 'declined',
      },
    ],
    routeSubmissions: [
      {
        id: randomUUID(),
        submittedAt: daysAgo(2),
        name: 'North Ridge Association',
        payload: 'New route proposal with scenic overlooks and educational signage.',
        status: 'pending',
      },
      {
        id: randomUUID(),
        submittedAt: daysAgo(10),
        name: 'City Trails Initiative',
        payload: 'Updated accessibility improvements for downtown loop.',
        status: 'approved',
      },
    ],
  },
  settings: {
    allowWaitlists: true,
    autoApproveVolunteers: false,
    donationGoal: 50000,
    weeklyDigest: true,
    featuredEventId: null,
    supportEmail: 'support@aces-platform.org',
  },
  analyticsHistory: Array.from({ length: 7 }).map((_, index) => {
    const labelDate = new Date(baseNow);
    labelDate.setMonth(labelDate.getMonth() - (6 - index));
    return {
      id: randomUUID(),
      label: labelDate.toLocaleString('en-US', { month: 'short' }),
      eventRegistrations: 120 + index * 18,
      volunteerCount: 40 + index * 6,
      donationTotal: 8500 + index * 950,
    } satisfies AnalyticsSnapshot;
  }),
};

const globalAdminStore = globalThis as typeof globalThis & {
  __ACES_ADMIN_STORE__?: AdminStore;
};

function clone<T>(value: T): T {
  return structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

function getStore(): AdminStore {
  if (!globalAdminStore.__ACES_ADMIN_STORE__) {
    globalAdminStore.__ACES_ADMIN_STORE__ = clone(defaultStore);
  }
  return globalAdminStore.__ACES_ADMIN_STORE__;
}

export function listResource<T extends ResourceKey>(key: T): AdminStore[T] {
  const store = getStore();
  return clone(store[key]);
}

export function createResource<T extends ResourceKey>(key: T, payload: Omit<AdminStore[T][number], 'id'>) {
  const store = getStore();
  const record = { id: randomUUID(), ...payload } as AdminStore[T][number];
  store[key] = [record, ...store[key]] as AdminStore[T];
  return clone(record);
}

export function updateResource<T extends ResourceKey>(
  key: T,
  id: string,
  payload: Partial<Omit<AdminStore[T][number], 'id'>>
) {
  const store = getStore();
  const index = store[key].findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error(`Record with id ${id} not found for ${key}`);
  }
  store[key][index] = {
    ...store[key][index],
    ...payload,
  } as AdminStore[T][number];
  return clone(store[key][index]);
}

export function deleteResource<T extends ResourceKey>(key: T, id: string) {
  const store = getStore();
  const before = store[key].length;
  store[key] = store[key].filter((item) => item.id !== id) as AdminStore[T];
  return before !== store[key].length;
}

export function bulkUpdateStatus<T extends ResourceKey>(key: T, ids: string[], status: string) {
  const store = getStore();
  const updated: AdminStore[T] = store[key].map((item) =>
    ids.includes(item.id)
      ? ({
          ...item,
          status,
        } as AdminStore[T][number])
      : item
  ) as AdminStore[T];
  store[key] = updated;
  return clone(store[key].filter((item) => ids.includes(item.id)));
}

export function getModerationQueue() {
  const store = getStore();
  return clone(store.moderation);
}

export function updateModerationEntry(
  queue: keyof AdminStore['moderation'],
  id: string,
  status: ModerationStatus
) {
  const store = getStore();
  const entries = store.moderation[queue];
  const index = entries.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error(`Moderation entry ${id} not found in ${queue}`);
  }
  entries[index] = { ...entries[index], status };
  store.moderation[queue] = entries;
  return clone(entries[index]);
}

export function getSettings() {
  return clone(getStore().settings);
}

export function updateSettings(payload: Partial<AdminSettings>) {
  const store = getStore();
  store.settings = {
    ...store.settings,
    ...payload,
  };
  return clone(store.settings);
}

export function getAnalyticsHistory() {
  return clone(getStore().analyticsHistory);
}

export function getDashboardStats() {
  const store = getStore();
  const events = store.events;
  const volunteers = store.volunteers;
  const donations = store.donations;

  const totalRegistrations = events.reduce((acc, event) => acc + event.registrations, 0);
  const totalCapacity = events.reduce((acc, event) => acc + event.capacity, 0);
  const activeVolunteers = volunteers.filter((volunteer) => volunteer.status === 'active').length;
  const totalVolunteers = volunteers.length;
  const donationTotal = donations.reduce((acc, donation) => acc + donation.amount, 0);
  const completedDonations = donations.filter((donation) => donation.status === 'completed').length;

  return {
    summary: {
      events: {
        total: events.length,
        totalCapacity,
        totalRegistrations,
        live: events.filter((event) => event.status === 'live').length,
      },
      volunteers: {
        total: totalVolunteers,
        active: activeVolunteers,
        hoursLast30Days: volunteers.reduce((acc, volunteer) => acc + volunteer.hoursLast30Days, 0),
      },
      donations: {
        total: donations.length,
        totalAmount: donationTotal,
        completed: completedDonations,
      },
    },
    charts: {
      registrations: store.analyticsHistory.map((snapshot) => ({
        label: snapshot.label,
        registrations: snapshot.eventRegistrations,
      })),
      volunteers: store.analyticsHistory.map((snapshot) => ({
        label: snapshot.label,
        volunteers: snapshot.volunteerCount,
      })),
      donations: store.analyticsHistory.map((snapshot) => ({
        label: snapshot.label,
        total: snapshot.donationTotal,
      })),
    },
  };
}

export function recordAnalyticsSnapshot(snapshot: AnalyticsSnapshot) {
  const store = getStore();
  store.analyticsHistory = [...store.analyticsHistory.slice(-5), snapshot];
}
