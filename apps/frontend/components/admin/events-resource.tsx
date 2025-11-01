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
import { Switch } from '@/components/ui/switch';
import { useAdminResource } from './use-admin-resource';
import { EventRecord } from '@/lib/admin-data-store';
import { formatDate } from '@/lib/utils';

const EVENT_CATEGORIES: EventRecord['category'][] = ['Community', 'Fundraising', 'Training'];
const EVENT_STATUSES: EventRecord['status'][] = ['draft', 'scheduled', 'live', 'completed', 'archived'];

type StatusVariant = 'default' | 'secondary' | 'success' | 'warning' | 'destructive';

const statusBadgeMap: Record<EventRecord['status'], StatusVariant> = {
  draft: 'secondary',
  scheduled: 'warning',
  live: 'success',
  completed: 'default',
  archived: 'destructive',
};

function isoToInput(date: string) {
  return date.slice(0, 10);
}

function clampRegistrations(registrations: number, capacity: number) {
  return Math.min(capacity, Math.max(0, registrations));
}

const defaultCreateState = {
  name: '',
  category: 'Community' as EventRecord['category'],
  location: '',
  date: isoToInput(new Date().toISOString()),
  capacity: 100,
  registrations: 0,
  status: 'draft' as EventRecord['status'],
  isFeatured: false,
  coordinator: '',
};

type CreateState = typeof defaultCreateState;

type EditState = Partial<CreateState> & { id?: string };

export function EventsResource({ initialEvents }: { initialEvents: EventRecord[] }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState<CreateState>(defaultCreateState);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditState>({});

  const {
    rows,
    create,
    update,
    destroy,
    bulkUpdate,
    error: resourceError,
  } = useAdminResource<EventRecord>('events', initialEvents);

  const allSelected = selectedIds.length === rows.length && rows.length > 0;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(rows.map((row) => row.id));
    }
  };

  const resetCreateForm = () => {
    setCreateForm({ ...defaultCreateState, date: isoToInput(new Date().toISOString()) });
  };

  const handleCreate = async () => {
    if (!createForm.name || !createForm.location || !createForm.coordinator) {
      return;
    }

    const capacity = Math.max(1, Number(createForm.capacity));
    const registrations = clampRegistrations(Number(createForm.registrations), capacity);

    try {
      await create({
        name: createForm.name,
        category: createForm.category,
        location: createForm.location,
        date: new Date(createForm.date).toISOString(),
        capacity,
        registrations,
        status: createForm.status,
        isFeatured: createForm.isFeatured,
        coordinator: createForm.coordinator,
      } as unknown as EventRecord);
      resetCreateForm();
      setIsCreating(false);
    } catch (error) {
      console.error('Failed to create event', error);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkStatus || selectedIds.length === 0) return;
    try {
      await bulkUpdate(selectedIds, bulkStatus);
      setSelectedIds([]);
      setBulkStatus('');
    } catch (error) {
      console.error('Bulk update failed', error);
    }
  };

  const startEditing = (event: EventRecord) => {
    setEditingId(event.id);
    setEditForm({
      id: event.id,
      name: event.name,
      category: event.category,
      location: event.location,
      date: isoToInput(event.date),
      capacity: event.capacity,
      registrations: event.registrations,
      status: event.status,
      isFeatured: event.isFeatured,
      coordinator: event.coordinator,
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    if (!editingId) return;

    const capacity = Math.max(1, Number(editForm.capacity ?? 1));
    const registrations = clampRegistrations(Number(editForm.registrations ?? 0), capacity);

    try {
      await update(editingId, {
        ...editForm,
        date: editForm.date ? new Date(editForm.date).toISOString() : undefined,
        capacity,
        registrations,
      } as Partial<EventRecord>);
      cancelEditing();
    } catch (error) {
      console.error('Unable to save event', error);
    }
  };

  const removeEvent = async (id: string) => {
    if (typeof window !== 'undefined' && !window.confirm('Are you sure you want to delete this event?')) {
      return;
    }
    try {
      await destroy(id);
    } catch (error) {
      console.error('Failed to delete event', error);
    }
  };

  const selectedCountLabel = useMemo(() => {
    if (selectedIds.length === 0) return 'No events selected';
    if (selectedIds.length === 1) return '1 event selected';
    return `${selectedIds.length} events selected`;
  }, [selectedIds.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Events</h1>
          <p className="text-sm text-muted-foreground">Manage event listings, capacity, and publication status.</p>
        </div>
        <Button onClick={() => setIsCreating((prev) => !prev)} aria-expanded={isCreating} aria-controls="create-event-panel">
          <PlusIcon className="mr-2 h-4 w-4" aria-hidden="true" />
          {isCreating ? 'Close form' : 'Create Event'}
        </Button>
      </div>

      {resourceError && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {resourceError}
        </div>
      )}

      {isCreating && (
        <Card id="create-event-panel" className="border-dashed">
          <CardHeader>
            <CardTitle>New Event</CardTitle>
            <CardDescription>Provide details for the event you want to publish.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="event-name">Name</Label>
              <Input
                id="event-name"
                value={createForm.name}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Community Gathering"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-location">Location</Label>
              <Input
                id="event-location"
                value={createForm.location}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, location: event.target.value }))}
                placeholder="City, State"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-category">Category</Label>
              <Select
                value={createForm.category}
                onValueChange={(value) =>
                  setCreateForm((prev) => ({ ...prev, category: value as EventRecord['category'] }))
                }
              >
                <SelectTrigger id="event-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-date">Date</Label>
              <Input
                id="event-date"
                type="date"
                value={createForm.date}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, date: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-capacity">Capacity</Label>
              <Input
                id="event-capacity"
                type="number"
                min={1}
                value={createForm.capacity}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, capacity: Number(event.target.value) }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-registrations">Registrations</Label>
              <Input
                id="event-registrations"
                type="number"
                min={0}
                value={createForm.registrations}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, registrations: Number(event.target.value) }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-status">Status</Label>
              <Select
                value={createForm.status}
                onValueChange={(value) =>
                  setCreateForm((prev) => ({ ...prev, status: value as EventRecord['status'] }))
                }
              >
                <SelectTrigger id="event-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-coordinator">Coordinator</Label>
              <Input
                id="event-coordinator"
                value={createForm.coordinator}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, coordinator: event.target.value }))}
                placeholder="Coordinator name"
                required
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="event-featured"
                checked={createForm.isFeatured}
                onCheckedChange={(checked) => setCreateForm((prev) => ({ ...prev, isFeatured: checked }))}
              />
              <Label htmlFor="event-featured">Feature this event</Label>
            </div>
            <div className="md:col-span-2 flex justify-end gap-3">
              <Button variant="outline" onClick={() => { resetCreateForm(); setIsCreating(false); }}>
                Cancel
              </Button>
              <Button onClick={handleCreate}>Create</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedIds.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Bulk Actions</CardTitle>
            <CardDescription>{selectedCountLabel}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select value={bulkStatus} onValueChange={setBulkStatus}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Update status" />
              </SelectTrigger>
              <SelectContent>
                {EVENT_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleBulkAction} disabled={!bulkStatus}>
              Apply to selected
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={allSelected}
                    aria-label="Select all events"
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Registrations</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((event) => {
                const isEditing = editingId === event.id;
                return (
                  <TableRow key={event.id} data-state={selectedIds.includes(event.id) ? 'selected' : undefined}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(event.id)}
                        onCheckedChange={() => toggleSelect(event.id)}
                        aria-label={`Select ${event.name}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {isEditing ? (
                        <Input
                          value={editForm.name ?? ''}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                        />
                      ) : (
                        event.name
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Select
                          value={(editForm.category as EventRecord['category']) ?? event.category}
                          onValueChange={(value) =>
                            setEditForm((prev) => ({ ...prev, category: value as EventRecord['category'] }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {EVENT_CATEGORIES.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        event.category
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          value={editForm.location ?? ''}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, location: event.target.value }))}
                        />
                      ) : (
                        event.location
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="date"
                          value={editForm.date ?? isoToInput(event.date)}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, date: event.target.value }))}
                        />
                      ) : (
                        formatDate(event.date)
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="number"
                          min={1}
                          value={editForm.capacity ?? event.capacity}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, capacity: Number(event.target.value) }))
                          }
                        />
                      ) : (
                        event.capacity
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="number"
                          min={0}
                          value={editForm.registrations ?? event.registrations}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, registrations: Number(event.target.value) }))
                          }
                        />
                      ) : (
                        `${event.registrations} / ${event.capacity}`
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Select
                          value={(editForm.status as EventRecord['status']) ?? event.status}
                          onValueChange={(value) =>
                            setEditForm((prev) => ({ ...prev, status: value as EventRecord['status'] }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {EVENT_STATUSES.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge variant={statusBadgeMap[event.status]}>{event.status}</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={editForm.isFeatured ?? event.isFeatured}
                            onCheckedChange={(checked) => setEditForm((prev) => ({ ...prev, isFeatured: checked }))}
                            aria-label="Feature event"
                          />
                          <span className="text-xs text-muted-foreground">Featured</span>
                        </div>
                      ) : (
                        <Badge variant={event.isFeatured ? 'success' : 'secondary'}>
                          {event.isFeatured ? 'Featured' : 'Standard'}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <div className="flex justify-end gap-2">
                          <Button size="sm" onClick={saveEdit}>
                            Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={cancelEditing}>
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="ghost" onClick={() => startEditing(event)}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only">Edit {event.name}</span>
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => removeEvent(event.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                            <span className="sr-only">Delete {event.name}</span>
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
