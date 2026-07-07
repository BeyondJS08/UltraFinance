# UltraFinance Mobile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal finance mobile app in Spanish with quick transaction registration, SQLite persistence, and Expo Router navigation.

**Architecture:** File-based routing with Expo Router, SQLite local database via `expo-sqlite`, React Hooks for state management, and StyleSheet-based theming with a purple color palette inspired by Oinkoin.

**Tech Stack:** React Native 0.81.5, Expo SDK 54, Expo Router 6, expo-sqlite, TypeScript, @expo/vector-icons

**Spec:** `ultrafinance_mobile/AGENTS.md`

---

### Fase 0: Setup y configuración inicial

**Files:**
- Modify: `app/_layout.tsx`
- Create: `constants/Colors.ts`
- Create: `constants/Typography.ts`
- Create: `constants/Defaults.ts`
- Create: `types/transaction.ts`
- Create: `types/category.ts`
- Create: `utils/format.ts`
- Create: `db/schema.ts`
- Create: `db/migrations.ts`
- Create: `db/queries.ts`
- Create: `hooks/useDatabase.ts`
- Create: `hooks/useCategories.ts`
- Create: `hooks/useTransactions.ts`
- Create: `components/ui/Button.tsx`
- Create: `components/ui/Card.tsx`
- Create: `components/ui/Input.tsx`
- Modify: `app.json`

- [ ] **Step 1: Install expo-sqlite**

```bash
npx expo install expo-sqlite
```

Expected: Success message with installed version.

- [ ] **Step 2: Create directory structure**

```bash
mkdir -p constants types utils db hooks components/ui components/transactions components/categories app/transaction app/categories
```

Expected: Directories created.

- [ ] **Step 3: Create color constants**

File: `constants/Colors.ts`

```ts
export const Colors = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#DDD6FE',
  accent: '#8B5CF6',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#1F2937',
  textMuted: '#6B7280',
  income: '#10B981',
  expense: '#EF4444',
  border: '#E5E7EB',
} as const;

export type ColorName = keyof typeof Colors;
```

- [ ] **Step 4: Create typography constants**

File: `constants/Typography.ts`

```ts
import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const Typography = {
  h1: { fontFamily, fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  h2: { fontFamily, fontSize: 24, fontWeight: '600' as const, lineHeight: 32 },
  h3: { fontFamily, fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  body: { fontFamily, fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodySmall: { fontFamily, fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  caption: { fontFamily, fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  amount: { fontFamily, fontSize: 36, fontWeight: '700' as const, lineHeight: 44 },
};
```

- [ ] **Step 5: Create default categories**

File: `constants/Defaults.ts`

```ts
export interface DefaultCategory {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
}

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: 'Salario', icon: 'cash', color: '#10B981', type: 'income' },
  { name: 'Freelance', icon: 'briefcase', color: '#3B82F6', type: 'income' },
  { name: 'Inversiones', icon: 'trending-up', color: '#8B5CF6', type: 'income' },
  { name: 'Alimentos', icon: 'fast-food', color: '#EF4444', type: 'expense' },
  { name: 'Transporte', icon: 'car', color: '#F59E0B', type: 'expense' },
  { name: 'Vivienda', icon: 'home', color: '#6366F1', type: 'expense' },
  { name: 'Servicios', icon: 'flash', color: '#EC4899', type: 'expense' },
  { name: 'Salud', icon: 'medkit', color: '#14B8A6', type: 'expense' },
  { name: 'Entretenimiento', icon: 'game-controller', color: '#F97316', type: 'expense' },
  { name: 'Educación', icon: 'book', color: '#06B6D4', type: 'expense' },
  { name: 'Ropa', icon: 'shirt', color: '#A855F7', type: 'expense' },
  { name: 'Otros', icon: 'ellipsis-horizontal', color: '#6B7280', type: 'expense' },
];
```

- [ ] **Step 6: Create TypeScript types**

File: `types/transaction.ts`

```ts
export interface Transaction {
  id: number;
  category_id: number;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  note?: string;
  created_at: string;
  updated_at: string;
}
```

File: `types/category.ts`

```ts
export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  created_at: string;
}
```

- [ ] **Step 7: Create format utilities**

File: `utils/format.ts`

```ts
export function formatCurrency(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
  });
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function currentMonthRange(): { start: string; end: string } {
  const now = new Date();
  const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const end = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;
  return { start, end };
}
```

- [ ] **Step 8: Update app.json name**

Edit `app.json` to change name to "UltraFinance":

```json
{
  "expo": {
    "name": "UltraFinance",
    "slug": "ultrafinance_mobile",
    ...
    "android": {
      ...
      "adaptiveIcon": {
        "backgroundColor": "#7C3AED",
        ...
      }
    },
    ...
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "imageWidth": 200,
          "resizeMode": "contain",
          "backgroundColor": "#7C3AED",
          "dark": {
            "backgroundColor": "#7C3AED"
          }
        }
      ]
    ]
  }
}
```

- [ ] **Step 9: Commit**

```bash
git add constants/ types/ utils/ app.json
git commit -m "chore: configura estructura inicial y tema de colores"
```

---

### Fase 1: Base de datos SQLite

**Files:**
- Create: `db/schema.ts`
- Create: `db/migrations.ts`
- Create: `db/queries.ts`
- Create: `hooks/useDatabase.ts`
- Create: `hooks/useCategories.ts`
- Create: `hooks/useTransactions.ts`

- [ ] **Step 1: Create SQLite schema**

File: `db/schema.ts`

```ts
export const CREATE_CATEGORIES_TABLE = `
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'ellipsis-horizontal',
    color TEXT NOT NULL DEFAULT '#6B7280',
    type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

export const CREATE_TRANSACTIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL,
    amount REAL NOT NULL CHECK(amount > 0),
    type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
    date TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
  );
`;

export const CREATE_INDEXES = [
  `CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);`,
  `CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);`,
  `CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);`,
];
```

- [ ] **Step 2: Create migrations**

File: `db/migrations.ts`

```ts
import * as SQLite from 'expo-sqlite';
import {
  CREATE_CATEGORIES_TABLE,
  CREATE_TRANSACTIONS_TABLE,
  CREATE_INDEXES,
} from './schema';
import { DEFAULT_CATEGORIES } from '@/constants/Defaults';
import type { DefaultCategory } from '@/constants/Defaults';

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
```

- [ ] **Step 3: Create database hook**

File: `hooks/useDatabase.ts`

```ts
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
```

- [ ] **Step 4: Create query functions**

File: `db/queries.ts`

```ts
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Transaction } from '@/types/transaction';
import type { Category } from '@/types/category';

// --- Categories ---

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

// --- Transactions ---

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
```

- [ ] **Step 5: Create useCategories hook**

File: `hooks/useCategories.ts`

```ts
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
      console.error('Error loading categories:', e);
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

  return { categories, loading, add, update, remove, reload: load };
}
```

- [ ] **Step 6: Create useTransactions hook**

File: `hooks/useTransactions.ts`

```ts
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
      console.error('Error loading transactions:', e);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    load();
  }, [load]);

  const add = useCallback(
    async (t: { category_id: number; amount: number; type: 'income' | 'expense'; date: string; note?: string }) => {
      if (!db) return null;
      const id = await queries.insertTransaction(db, t);
      await load();
      return id;
    },
    [db, load]
  );

  const update = useCallback(
    async (id: number, t: { category_id: number; amount: number; type: 'income' | 'expense'; date: string; note?: string }) => {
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

  const getMonthlySummary = useCallback(
    async () => {
      if (!db) return { totalIncome: 0, totalExpense: 0, balance: 0 };
      const { start, end } = currentMonthRange();
      const summary = await queries.getMonthlySummary(db, start, end);
      return {
        ...summary,
        balance: summary.totalIncome - summary.totalExpense,
      };
    },
    [db]
  );

  return { transactions, loading, add, update, remove, reload: load, getMonthlySummary };
}
```

- [ ] **Step 7: Commit**

```bash
git add db/ hooks/ && git commit -m "feat: implementa esquema SQLite y hooks de acceso a datos"
```

---

### Fase 2: Navegación y layouts

**Files:**
- Create: `app/+not-found.tsx`
- Create: `app/(tabs)/history.tsx`
- Create: `app/(tabs)/stats.tsx`
- Create: `components/ui/Button.tsx`
- Create: `components/ui/Card.tsx`
- Create: `components/ui/Input.tsx`
- Modify: `app/_layout.tsx`
- Modify: `app/(tabs)/_layout.tsx`
- Delete: `app/(tabs)/explore.tsx`
- Delete: `app/modal.tsx`
- Delete: `components/external-link.tsx`
- Delete: `components/haptic-tab.tsx`
- Delete: `components/hello-wave.tsx`
- Delete: `components/parallax-scroll-view.tsx`
- Delete: `components/themed-text.tsx`
- Delete: `components/themed-view.tsx`
- Delete: `components/ui/collapsible.tsx`
- Delete: `components/ui/icon-symbol.ios.tsx`
- Delete: `components/ui/icon-symbol.tsx`
- Delete: `hooks/use-color-scheme.ts`
- Delete: `hooks/use-color-scheme.web.ts`
- Delete: `hooks/use-theme-color.ts`
- Delete: `constants/theme.ts`

- [ ] **Step 1: Remove boilerplate files**

```bash
rm -f app/(tabs)/explore.tsx app/modal.tsx components/external-link.tsx components/haptic-tab.tsx components/hello-wave.tsx components/parallax-scroll-view.tsx components/themed-text.tsx components/themed-view.tsx components/ui/collapsible.tsx components/ui/icon-symbol.ios.tsx components/ui/icon-symbol.tsx hooks/use-color-scheme.ts hooks/use-color-scheme.web.ts hooks/use-theme-color.ts constants/theme.ts
```

- [ ] **Step 2: Create Button component**

File: `components/ui/Button.tsx`

```tsx
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
}

export default function Button({ title, onPress, variant = 'primary', disabled, loading }: ButtonProps) {
  const bgColor = variant === 'primary' ? Colors.primary
    : variant === 'danger' ? Colors.expense
    : 'transparent';
  const textColor = variant === 'secondary' ? Colors.primary : Colors.surface;
  const borderColor = variant === 'secondary' ? Colors.primary : 'transparent';

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: bgColor, borderColor, borderWidth: variant === 'secondary' ? 1.5 : 0 }, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  text: {
    ...Typography.body,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
```

- [ ] **Step 3: Create Card component**

File: `components/ui/Card.tsx`

```tsx
import { View, StyleSheet, type ViewProps } from 'react-native';
import { Colors } from '@/constants/Colors';

interface CardProps extends ViewProps {
  children: React.ReactNode;
}

export default function Card({ children, style, ...props }: CardProps) {
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
});
```

- [ ] **Step 4: Update root layout**

File: `app/_layout.tsx`

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useDatabase } from '@/hooks/useDatabase';
import { ActivityIndicator, View, StyleSheet, Text } from 'react-native';
import { Colors } from '@/constants/Colors';

export default function RootLayout() {
  const { isReady, error } = useDatabase();

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: Colors.expense }}>Error al iniciar la base de datos</Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="transaction/add" options={{ presentation: 'modal', title: 'Nueva transacción', headerTintColor: Colors.primary }} />
        <Stack.Screen name="transaction/[id]" options={{ presentation: 'modal', title: 'Detalle', headerTintColor: Colors.primary }} />
        <Stack.Screen name="categories/index" options={{ presentation: 'modal', title: 'Categorías', headerTintColor: Colors.primary }} />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});
```

- [ ] **Step 5: Update tab layout**

File: `app/(tabs)/_layout.tsx`

```tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
        },
        headerStyle: {
          backgroundColor: Colors.surface,
        },
        headerTintColor: Colors.text,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Historial',
          tabBarIcon: ({ color, size }) => <Ionicons name="list-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Estadísticas',
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
```

- [ ] **Step 6: Create placeholder screens**

File: `app/(tabs)/history.tsx` — placeholder:

```tsx
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

export default function HistoryScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Historial</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  text: { fontSize: 18, color: Colors.textMuted },
});
```

File: `app/(tabs)/stats.tsx` — placeholder:

```tsx
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

export default function StatsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Estadísticas</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  text: { fontSize: 18, color: Colors.textMuted },
});
```

- [ ] **Step 7: Create +not-found.tsx**

File: `app/+not-found.tsx`

```tsx
import { Link, Stack } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View style={styles.container}>
        <Text style={styles.title}>Esta página no existe</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Ir al inicio</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  title: { fontSize: 20, fontWeight: '600', color: Colors.text, marginBottom: 16 },
  link: { paddingVertical: 12 },
  linkText: { fontSize: 16, color: Colors.primary },
});
```

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: configura navegación por tabs y layout base"
```

---

### Fase 3: Dashboard y registro rápido

**Files:**
- Modify: `app/(tabs)/index.tsx` — full dashboard
- Create: `app/transaction/add.tsx` — add transaction form
- Create: `components/transactions/TransactionForm.tsx` — shared form component

---

### Fase 4: Historial y detalle de transacciones

**Files:**
- Modify: `app/(tabs)/history.tsx` — full history list
- Create: `app/transaction/[id].tsx` — detail/edit/delete

---

### Fase 5: Gestión de categorías

**Files:**
- Modify: `app/categories/index.tsx` — category management
- Create: `components/categories/CategoryForm.tsx`

---

### Fase 6: Estadísticas simples

**Files:**
- Modify: `app/(tabs)/stats.tsx` — monthly stats

---

### Fase 7: Pulido y ajustes finales

**Files:**
- Modify: Various files for empty states, error handling, accessibility
