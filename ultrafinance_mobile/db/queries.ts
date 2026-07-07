import type { SQLiteDatabase } from 'expo-sqlite';
import type { Transaction } from '@/types/transaction';
import type { Category } from '@/types/category';

export async function getAllCategories(db: SQLiteDatabase): Promise<Category[]> {
  return await db.getAllAsync<Category>('SELECT * FROM categories ORDER BY type, name');
}

export async function getCategoriesByType(
  db: SQLiteDatabase,
  type: 'income' | 'expense'
): Promise<Category[]> {
  return await db.getAllAsync<Category>(
    'SELECT * FROM categories WHERE type = ? ORDER BY name',
    [type]
  );
}

export async function insertCategory(
  db: SQLiteDatabase,
  cat: { name: string; icon: string; color: string; type: 'income' | 'expense' }
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO categories (name, icon, color, type) VALUES (?, ?, ?, ?)',
    [cat.name, cat.icon, cat.color, cat.type]
  );
  return result.lastInsertRowId;
}

export async function updateCategory(
  db: SQLiteDatabase,
  id: number,
  cat: { name: string; icon: string; color: string; type: 'income' | 'expense' }
): Promise<void> {
  await db.runAsync(
    'UPDATE categories SET name = ?, icon = ?, color = ?, type = ? WHERE id = ?',
    [cat.name, cat.icon, cat.color, cat.type, id]
  );
}

export async function deleteCategory(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
}

export async function getTransactionCountByCategory(
  db: SQLiteDatabase,
  categoryId: number
): Promise<number> {
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM transactions WHERE category_id = ?',
    [categoryId]
  );
  return result?.count ?? 0;
}

export async function getAllTransactions(db: SQLiteDatabase): Promise<Transaction[]> {
  return await db.getAllAsync<Transaction>(
    'SELECT * FROM transactions ORDER BY date DESC, created_at DESC'
  );
}

export async function getTransactionsByMonth(
  db: SQLiteDatabase,
  startDate: string,
  endDate: string
): Promise<Transaction[]> {
  return await db.getAllAsync<Transaction>(
    'SELECT * FROM transactions WHERE date >= ? AND date <= ? ORDER BY date DESC, created_at DESC',
    [startDate, endDate]
  );
}

export async function insertTransaction(
  db: SQLiteDatabase,
  t: { category_id: number; amount: number; type: 'income' | 'expense'; date: string; note?: string }
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO transactions (category_id, amount, type, date, note) VALUES (?, ?, ?, ?, ?)',
    [t.category_id, t.amount, t.type, t.date, t.note ?? null]
  );
  return result.lastInsertRowId;
}

export async function updateTransaction(
  db: SQLiteDatabase,
  id: number,
  t: { category_id: number; amount: number; type: 'income' | 'expense'; date: string; note?: string }
): Promise<void> {
  await db.runAsync(
    "UPDATE transactions SET category_id = ?, amount = ?, type = ?, date = ?, note = ?, updated_at = datetime('now') WHERE id = ?",
    [t.category_id, t.amount, t.type, t.date, t.note ?? null, id]
  );
}

export async function deleteTransaction(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
}

export async function getMonthlySummary(
  db: SQLiteDatabase,
  startDate: string,
  endDate: string
): Promise<{ totalIncome: number; totalExpense: number }> {
  const result = await db.getFirstAsync<{ totalIncome: number; totalExpense: number }>(
    `SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as totalIncome,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as totalExpense
    FROM transactions
    WHERE date >= ? AND date <= ?`,
    [startDate, endDate]
  );
  return result ?? { totalIncome: 0, totalExpense: 0 };
}

export async function getTransactionWithCategory(
  db: SQLiteDatabase,
  transactionId: number
): Promise<(Transaction & { category_name: string; category_icon: string; category_color: string }) | null> {
  const result = await db.getFirstAsync(
    `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
     FROM transactions t
     JOIN categories c ON t.category_id = c.id
     WHERE t.id = ?`,
    [transactionId]
  );
  return result as any;
}
