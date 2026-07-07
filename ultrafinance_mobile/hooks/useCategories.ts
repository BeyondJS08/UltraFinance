import { useState, useEffect, useCallback } from 'react';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Category } from '@/types/category';
import * as queries from '@/db/queries';

export function useCategories(db: SQLiteDatabase | null) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!db) return;
    try {
      const data = await queries.getAllCategories(db);
      setCategories(data);
    } catch (e) {
      console.error('Error al cargar categorías:', e);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    load();
  }, [load]);

  const add = useCallback(
    async (cat: { name: string; icon: string; color: string; type: 'income' | 'expense' }) => {
      if (!db) return;
      await queries.insertCategory(db, cat);
      await load();
    },
    [db, load]
  );

  const update = useCallback(
    async (id: number, cat: { name: string; icon: string; color: string; type: 'income' | 'expense' }) => {
      if (!db) return;
      await queries.updateCategory(db, id, cat);
      await load();
    },
    [db, load]
  );

  const remove = useCallback(
    async (id: number) => {
      if (!db) return;
      await queries.deleteCategory(db, id);
      await load();
    },
    [db, load]
  );

  const getTransactionCount = useCallback(
    async (categoryId: number): Promise<number> => {
      if (!db) return 0;
      return await queries.getTransactionCountByCategory(db, categoryId);
    },
    [db]
  );

  return { categories, loading, add, update, remove, reload: load, getTransactionCount };
}
