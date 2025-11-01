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
import { NewsRecord } from '@/lib/admin-data-store';
import { formatDate } from '@/lib/utils';

const NEWS_CATEGORIES: NewsRecord['category'][] = ['Announcement', 'Impact', 'Volunteer Spotlight'];
const NEWS_STATUSES: NewsRecord['status'][] = ['draft', 'review', 'published', 'archived'];

type StatusVariant = 'default' | 'secondary' | 'success' | 'warning' | 'destructive';

const statusBadgeMap: Record<NewsRecord['status'], StatusVariant> = {
  draft: 'secondary',
  review: 'warning',
  published: 'success',
  archived: 'destructive',
};

const defaultCreateState = {
  title: '',
  author: '',
  category: 'Announcement' as NewsRecord['category'],
  publishedAt: new Date().toISOString().slice(0, 10),
  status: 'draft' as NewsRecord['status'],
  locale: 'en-US',
};

type CreateState = typeof defaultCreateState;

type EditState = Partial<CreateState> & { id?: string };

export function NewsResource({ initialNews }: { initialNews: NewsRecord[] }) {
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
  } = useAdminResource<NewsRecord>('news', initialNews);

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
    setCreateForm({ ...defaultCreateState, publishedAt: new Date().toISOString().slice(0, 10) });
  };

  const handleCreate = async () => {
    if (!createForm.title || !createForm.author) {
      return;
    }

    try {
      await create({
        title: createForm.title,
        author: createForm.author,
        category: createForm.category,
        publishedAt: new Date(createForm.publishedAt).toISOString(),
        status: createForm.status,
        locale: createForm.locale,
      } as unknown as NewsRecord);
      resetCreateForm();
      setIsCreating(false);
    } catch (error) {
      console.error('Failed to create news item', error);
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

  const startEditing = (record: NewsRecord) => {
    setEditingId(record.id);
    setEditForm({
      id: record.id,
      title: record.title,
      author: record.author,
      category: record.category,
      publishedAt: record.publishedAt.slice(0, 10),
      status: record.status,
      locale: record.locale,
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
        publishedAt: editForm.publishedAt ? new Date(editForm.publishedAt).toISOString() : undefined,
      } as Partial<NewsRecord>);
      cancelEditing();
    } catch (error) {
      console.error('Unable to save news', error);
    }
  };

  const deleteNews = async (id: string) => {
    if (typeof window !== 'undefined' && !window.confirm('Delete this article?')) {
      return;
    }
    try {
      await destroy(id);
    } catch (error) {
      console.error('Unable to delete news', error);
    }
  };

  const selectedSummary = useMemo(() => {
    if (selectedIds.length === 0) return 'No articles selected';
    if (selectedIds.length === 1) return '1 article selected';
    return `${selectedIds.length} articles selected`;
  }, [selectedIds.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">News</h1>
          <p className="text-sm text-muted-foreground">Publish updates, highlight volunteer stories, and manage announcements.</p>
        </div>
        <Button onClick={() => setIsCreating((prev) => !prev)} aria-expanded={isCreating} aria-controls="create-news-panel">
          <PlusIcon className="mr-2 h-4 w-4" aria-hidden="true" />
          {isCreating ? 'Close form' : 'Create Article'}
        </Button>
      </div>

      {resourceError && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {resourceError}
        </div>
      )}

      {isCreating && (
        <Card id="create-news-panel" className="border-dashed">
          <CardHeader>
            <CardTitle>New Article</CardTitle>
            <CardDescription>Compose a news update for the ACES community.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="news-title">Title</Label>
              <Input
                id="news-title"
                value={createForm.title}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="Quarterly Impact Highlights"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="news-author">Author</Label>
              <Input
                id="news-author"
                value={createForm.author}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, author: event.target.value }))}
                placeholder="Communications Team"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="news-category">Category</Label>
              <Select
                value={createForm.category}
                onValueChange={(value) =>
                  setCreateForm((prev) => ({ ...prev, category: value as NewsRecord['category'] }))
                }
              >
                <SelectTrigger id="news-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NEWS_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="news-date">Publish date</Label>
              <Input
                id="news-date"
                type="date"
                value={createForm.publishedAt}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, publishedAt: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="news-locale">Locale</Label>
              <Input
                id="news-locale"
                value={createForm.locale}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, locale: event.target.value }))}
                placeholder="en-US"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="news-status">Status</Label>
              <Select
                value={createForm.status}
                onValueChange={(value) =>
                  setCreateForm((prev) => ({ ...prev, status: value as NewsRecord['status'] }))
                }
              >
                <SelectTrigger id="news-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NEWS_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                {NEWS_STATUSES.map((status) => (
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
                  <Checkbox checked={allSelected} onCheckedChange={toggleSelectAll} aria-label="Select all articles" />
                </TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Published</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Locale</TableHead>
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
                        aria-label={`Select ${record.title}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {isEditing ? (
                        <Input
                          value={editForm.title ?? ''}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, title: event.target.value }))}
                        />
                      ) : (
                        record.title
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          value={editForm.author ?? ''}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, author: event.target.value }))}
                        />
                      ) : (
                        record.author
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Select
                          value={(editForm.category as NewsRecord['category']) ?? record.category}
                          onValueChange={(value) =>
                            setEditForm((prev) => ({ ...prev, category: value as NewsRecord['category'] }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {NEWS_CATEGORIES.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        record.category
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="date"
                          value={editForm.publishedAt ?? record.publishedAt.slice(0, 10)}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, publishedAt: event.target.value }))
                          }
                        />
                      ) : (
                        formatDate(record.publishedAt)
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Select
                          value={(editForm.status as NewsRecord['status']) ?? record.status}
                          onValueChange={(value) =>
                            setEditForm((prev) => ({ ...prev, status: value as NewsRecord['status'] }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {NEWS_STATUSES.map((status) => (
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
                          value={editForm.locale ?? record.locale}
                          onChange={(event) => setEditForm((prev) => ({ ...prev, locale: event.target.value }))}
                        />
                      ) : (
                        record.locale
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
                            <span className="sr-only">Edit {record.title}</span>
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => deleteNews(record.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                            <span className="sr-only">Delete {record.title}</span>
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
