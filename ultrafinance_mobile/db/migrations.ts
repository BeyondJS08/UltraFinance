import * as SQLite from 'expo-sqlite';
import {
  CREATE_CATEGORIES_TABLE,
  CREATE_TRANSACTIONS_TABLE,
  CREATE_INDEXES,
} from './schema';
import { DEFAULT_CATEGORIES } from '@/constants/Defaults';

export async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
  `);

  await db.execAsync(CREATE_CATEGORIES_TABLE);
  await db.execAsync(CREATE_TRANSACTIONS_TABLE);

  for (const indexSql of CREATE_INDEXES) {
    await db.execAsync(indexSql);
  }

  const count = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM categories'
  );

  if (count?.count === 0) {
    const insertStmt = await db.prepareAsync(
      'INSERT INTO categories (name, icon, color, type) VALUES ($name, $icon, $color, $type)'
    );

    for (const cat of DEFAULT_CATEGORIES) {
      await insertStmt.executeAsync({
        $name: cat.name,
        $icon: cat.icon,
        $color: cat.color,
        $type: cat.type,
      });
    }
    await insertStmt.finalizeAsync();
  }
}
