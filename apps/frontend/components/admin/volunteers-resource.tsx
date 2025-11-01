'use client';

import { useMemo, useState } from 'react';
import { PlusIcon, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminResource } from './use-admin-resource';
import { VolunteerRecord } from '@/lib/admin-data-store';
import { formatDate, formatNumber } from '@/lib/utils';

const VOLUNTEER_ROLES: VolunteerRecord['role'][] = ['Coordinator', 'Guide', 'Support'];
const VOLUNTEER_STATUSES: VolunteerRecord['status'][] = ['pending', 'active', 'inactive'];

const statusBadgeMap: Record<VolunteerRecord['status'], 'secondary' | 'success' | 'destructive'> = {
  pending: 'secondary',
  active: 'success',
  inactive: 'destructive',
};

const defaultCreateState = {
  fullName: '',
  email: '',
  role: 'Guide' as VolunteerRecord['role'],
  status: 'pending' as VolunteerRecord['status'],
  hoursLast30Days: 0,
  joinedAt: new Date().toISOString().slice(0, 10),
};

type CreateState = typeof defaultCreateState;

type EditState = Partial<CreateState> & { id?: string };

export function VolunteersResource({ initialVolunteers }: { initialVolunteers: VolunteerRecord[] }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  the rest ...