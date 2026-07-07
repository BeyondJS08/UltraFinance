import * as SQLite from 'expo-sqlite';
import { useRef, useState, useEffect } from 'react';
import { runMigrations } from '@/db/migrations';

let globalDb: SQLite.SQLiteDatabase | null = null;

export function useDatabase() {
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(globalDb);
  const [isReady, setIsReady] = useState(!!globalDb);
  const [error, setError] = useState<Error | null>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    (async () => {
      try {
        const database = await SQLite.openDatabaseAsync('ultrafinance.db');
        await runMigrations(database);
        globalDb = database;
        setDb(database);
        setIsReady(true);
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
      }
    })();
  }, []);

  return { db, isReady, error };
}
