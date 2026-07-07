import { useState, useEffect, useCallback } from 'react';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Transaction } from '@/types/transaction';
import * as queries from '@/db/queries';
import { currentMonthRange } from '@/utils/format';

export function useTransactions(db: SQLiteDatabase | null) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!db) return;
    try {
      const data = await queries.getAllTransactions(db);
      setTransactions(data);
    } catch (e) {
      console.error('Error al cargar transacciones:', e);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    load();
  }, [load]);

  const add = useCallback(
    async (t: {
      category_id: number;
      amount: number;
      type: 'income' | 'expense';
      date: string;
      note?: string;
    }) => {
      if (!db) return null;
      const id = await queries.insertTransaction(db, t);
      await load();
      return id;
    },
    [db, load]
  );

  const update = useCallback(
    async (
      id: number,
      t: {
        category_id: number;
        amount: number;
        type: 'income' | 'expense';
        date: string;
        note?: string;
      }
    ) => {
      if (!db) return;
      await queries.updateTransaction(db, id, t);
      await load();
    },
    [db, load]
  );

  const remove = useCallback(
    async (id: number) => {
      if (!db) return;
      await queries.deleteTransaction(db, id);
      await load();
    },
    [db, load]
  );

  const getMonthlySummary = useCallback(async () => {
    if (!db) return { totalIncome: 0, totalExpense: 0, balance: 0 };
    const { start, end } = currentMonthRange();
    const summary = await queries.getMonthlySummary(db, start, end);
    return {
      ...summary,
      balance: summary.totalIncome - summary.totalExpense,
    };
  }, [db]);

  return {
    transactions,
    loading,
    add,
    update,
    remove,
    reload: load,
    getMonthlySummary,
  };
}
