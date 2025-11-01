'use client';

import { useCallback, useState } from 'react';

type ResourceName = 'events' | 'news' | 'routes' | 'volunteers' | 'donations';

type AnyRecord = {
  id: string;
  [key: string]: unknown;
};

export function useAdminResource<T extends AnyRecord>(resource: ResourceName, initialData: T[]) {
  const [rows, setRows] = useState<T[]>(initialData);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const refresh = useCallback(async () => {
    const response = await fetch(`/api/admin/${resource}`);
    if (!response.ok) {
      throw new Error('Unable to refresh data');
    }
    const data = await response.json();
    setRows(data);
  }, [resource]);

  const create = useCallback(
    async (payload: Partial<T>) => {
      setError(null);
      const optimistic: T = { id: `temp-${Date.now()}`, ...payload } as T;
      setRows((prev) => [optimistic, ...prev]);

      try {
        const response = await fetch(`/api/admin/${resource}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error('Failed to create record');
        }

        const created = await response.json();
        setRows((prev) => prev.map((item) => (item.id === optimistic.id ? created : item)));
        return created as T;
      } catch (err) {
        setRows((prev) => prev.filter((item) => item.id !== optimistic.id));
        setError((err as Error).message);
        throw err;
      }
    },
    [resource]
  );

  const update = useCallback(
    async (id: string, payload: Partial<T>) => {
      setError(null);
      setIsSaving(true);
      const previous = rows.find((item) => item.id === id);
      setRows((prev) => prev.map((item) => (item.id === id ? ({ ...item, ...payload } as T) : item)));

      try {
        const response = await fetch(`/api/admin/${resource}/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error('Failed to update record');
        }

        const updated = await response.json();
        setRows((prev) => prev.map((item) => (item.id === id ? updated : item)));
        return updated as T;
      } catch (err) {
        if (previous) {
          setRows((prev) => prev.map((item) => (item.id === id ? (previous as T) : item)));
        }
        setError((err as Error).message);
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [resource, rows]
  );

  const destroy = useCallback(
    async (id: string) => {
      setError(null);
      const previous = rows;
      setRows((prev) => prev.filter((item) => item.id !== id));

      try {
        const response = await fetch(`/api/admin/${resource}/${id}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          throw new Error('Failed to delete record');
        }
      } catch (err) {
        setRows(previous);
        setError((err as Error).message);
        throw err;
      }
    },
    [resource, rows]
  );

  const bulkUpdate = useCallback(
    async (ids: string[], status: string) => {
      setError(null);
      const previous = rows;
      setRows((prev) =>
        prev.map((item) => (ids.includes(item.id) ? ({ ...item, status } as T) : item))
      );

      try {
        const response = await fetch('/api/admin/bulk-action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ resource, ids, status }),
        });
        if (!response.ok) {
          throw new Error('Bulk action failed');
        }
        const data = await response.json();
        const updatedRecords: T[] = data.updated ?? [];
        setRows((prev) =>
          prev.map((item) => {
            const updated = updatedRecords.find((row) => row.id === item.id);
            return updated ? updated : item;
          })
        );
        return updatedRecords;
      } catch (err) {
        setRows(previous);
        setError((err as Error).message);
        throw err;
      }
    },
    [resource, rows]
  );

  return {
    rows,
    error,
    setError,
    isSaving,
    create,
    update,
    destroy,
    bulkUpdate,
    refresh,
  };
}
