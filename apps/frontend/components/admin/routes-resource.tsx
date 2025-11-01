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
import { RouteRecord } from '@/lib/admin-data-store';
import { formatDate } from '@/lib/utils';

const ROUTE_DIFFICULTIES: RouteRecord['difficulty'][] = ['Beginner', 'Intermediate', 'Advanced'];
const ROUTE_STATUSES: RouteRecord['status'][] = ['pending', 'active', 'inactive'];

const statusBadgeMap: Record<RouteRecord['status'], 'secondary' | 'success' | 'destructive'> = {
  pending: 'secondary',
  active: 'success',
  inactive: 'destructive',
};

const defaultCreateState = {
  name: '',
  region: '',
  distanceKm: 5,
  difficulty: 'Beginner' as RouteRecord['difficulty'],
  status: 'pending' as RouteRecord['status'],
  lastReviewedAt: new Date().toISOString().slice(0, 10),
};

type CreateState = typeof defaultCreateState;

type EditState = Partial<CreateState> & { id?: string };

export function RoutesResource({ initialRoutes }: { initialRoutes: RouteRecord[] }) {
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
  } = useAdminResource<RouteRecord>('routes', initialRoutes);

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
    setCreateForm({ ...defaultCreateState, lastReviewedAt: new Date().toISOString().slice(0, 10) });
  };

  const handleCreate = async () => {
    if (!createForm.name || !createForm.region) {
      return;
    }
    try {
      await create({
        name: createForm.name,
        region: createForm.region,
        distanceKm: Number(createForm.distanceKm),
        difficulty: createForm.difficulty,
        status: createForm.status,
        lastReviewedAt: new Date(createForm.lastReviewedAt).toISOString(),
      } as unknown as RouteRecord);
      resetCreateForm();
      setIsCreating(false);
    } catch (error) {
      console.error('Failed to create route', error);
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

  const startEditing = (record: RouteRecord) => {
    setEditingId(record.id);
    setEditForm({
      id: record.id,
      name: record.name,
      region: record.region,
      distanceKm: record.distanceKm,
      difficulty: record.difficulty,
      status: record.status,
      lastReviewedAt: record.lastReviewedAt.slice(0, 10),
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      await update(editingId, {
        ...editForm,
        distanceKm: editForm.distanceKm ?? undefined,
        lastReviewedAt: editForm.lastReviewedAt ? new Date(editForm.lastReviewedAt).toISOString() : undefined,
      } as Partial<RouteRecord>);
      cancelEditing();
    } catch (error) {
      console.error('Unable to save route', error);
    }
  };

  const deleteRoute = async (id: string) => {
    if (typeof window !== 'undefined' && !window.confirm('Delete this route?')) {
      return;
    }
    try {
      await destroy(id);
    } catch (error) {
      console.error('Unable to delete route', error);
    }
  };

  const selectedSummary = useMemo(() => {
    if (selectedIds.length === 0) return 'No routes selected';
    if (selectedIds.length === 1) return '1 route selected';
    return `${selectedIds.length} routes selected`;
  }, [selectedIds.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Routes</h1>
          <p className="text-sm text-muted-foreground">Approve new routes, review difficulty ratings, and track audits.</p>
        </div>
        <Button onClick={() => setIsCreating((prev) => !prev)} aria-expanded={isCreating} aria-controls="create-route-panel">
          <PlusIcon className="mr-2 h-4 w-4" aria-hidden="true" />
          {isCreating ? 'Close form' : 'Add Route'}
        </Button>
      </div>

      {resourceError && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {resourceError}
        </div>
      )}

      {isCreating && (
        <Card id="create-route-panel" className="border-dashed">
          <CardHeader>
            <CardTitle>New Route</CardTitle>
            <CardDescription>Register a new trail or route submission.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="route-name">Name</Label>
              <Input
                id="route-name"
                value={createForm.name}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Cedar Grove Loop"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="route-region">Region</Label>
              <Input
                id="route-region"
                value={createForm.region}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, region: event.target.value }))}
                placeholder="North Cascades"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="route-distance">Distance (km)</Label>
              <Input
                id="route-distance"
                type="number"
                min={0}
                value={createForm.distanceKm}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, distanceKm: Number(event.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="route-difficulty">Difficulty</Label>
              <Select
                value={createForm.difficulty}
                onValueChange={(value) =>
                  setCreateForm((prev) => ({ ...prev, difficulty: value as RouteRecord['difficulty'] }))
                }
              >
                <SelectTrigger id="route-difficulty">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROUTE_DIFFICULTIES.map((difficulty) => (
                    <SelectItem key={difficulty} value={difficulty}>
                      {difficulty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="route-status">Status</Label>
              <Select
                value={createForm.status}
                onValueChange={(value) =>
                  setCreateForm((prev) => ({ ...prev, status: value as RouteRecord['status'] }))
                }
              >
                <SelectTrigger id="route-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROUTE_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="route-reviewed">Last reviewed</Label>
              <Input
                id="route-reviewed"
                type="date"
                value={createForm.lastReviewedAt}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, lastReviewedAt: event.target.value }))}
              />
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
            <CardDescription>{selectedSummary}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select value={bulkStatus} onValueChange={setBulkStatus}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Update status" />
              </SelectTrigger>
              <SelectContent>
                {ROUTE_STATUSES.map((status) => (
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
                  <Checkbox checked={allSelected} onCheckedChange={toggleSelectAll} aria-label="Select all routes" />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Distance</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Reviewed</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((record) => {
                const isEditing = editingId === record.id;
                return (
                  <TableRow key={record.id} data-state={selectedIds.includes(record.id) ? 'selected' : undefined}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(record.id)}
                        onCheckedChange={() => toggleSelect(record.id)}
                        aria-label={`Select ${record.name}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {isEditing ? (
                        <Input
                          value={editForm.name ?? ''}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                        />
                      ) : (
                        record.name
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          value={editForm.region ?? ''}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, region: event.target.value }))}
                        />
                      ) : (
                        record.region
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="number"
                          min={0}
                          value={editForm.distanceKm ?? record.distanceKm}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, distanceKm: Number(event.target.value) }))}
                        />
                      ) : (
                        `${record.distanceKm.toFixed(1)} km`
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Select
                          value={(editForm.difficulty as RouteRecord['difficulty']) ?? record.difficulty}
                          onValueChange={(value) =>
                            setEditForm((prev) => ({ ...prev, difficulty: value as RouteRecord['difficulty'] }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROUTE_DIFFICULTIES.map((diff) => (
                              <SelectItem key={diff} value={diff}>
                                {diff}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        record.difficulty
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Select
                          value={(editForm.status as RouteRecord['status']) ?? record.status}
                          onValueChange={(value) =>
                            setEditForm((prev) => ({ ...prev, status: value as RouteRecord['status'] }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROUTE_STATUSES.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge variant={statusBadgeMap[record.status]}>{record.status}</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="date"
                          value={editForm.lastReviewedAt ?? record.lastReviewedAt.slice(0, 10)}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, lastReviewedAt: event.target.value }))}
                        />
                      ) : (
                        formatDate(record.lastReviewedAt)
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
                          <Button size="sm" variant="ghost" onClick={() => startEditing(record)}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only">Edit {record.name}</span>
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => deleteRoute(record.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                            <span className="sr-only">Delete {record.name}</span>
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
