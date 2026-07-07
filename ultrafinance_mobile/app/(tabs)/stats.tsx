import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import Card from '@/components/ui/Card';
import { useDatabase } from '@/hooks/useDatabase';
import { useTransactions } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import { formatCurrency, currentMonthRange } from '@/utils/format';
import * as queries from '@/db/queries';

interface CategoryTotals {
  categoryId: number;
  name: string;
  icon: string;
  color: string;
  total: number;
  percentage: number;
}

export default function StatsScreen() {
  const { db } = useDatabase();
  const { transactions, loading, getMonthlySummary } = useTransactions(db);
  const { categories } = useCategories(db);

  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [expenseByCategory, setExpenseByCategory] = useState<CategoryTotals[]>([]);

  const loadData = useCallback(async () => {
    if (!db) return;
    const s = await getMonthlySummary();
    setSummary(s);

    const { start, end } = currentMonthRange();
    const monthlyTxs = await queries.getTransactionsByMonth(db, start, end);
    const expenses = monthlyTxs.filter((tx) => tx.type === 'expense');
    const totalExpense = expenses.reduce((sum, tx) => sum + tx.amount, 0);

    const catMap = new Map<number, number>();
    for (const tx of expenses) {
      catMap.set(tx.category_id, (catMap.get(tx.category_id) ?? 0) + tx.amount);
    }

    const breakdown: CategoryTotals[] = [];
    for (const [catId, total] of catMap) {
      const cat = categories.find((c) => c.id === catId);
      breakdown.push({
        categoryId: catId,
        name: cat?.name ?? 'Sin categoría',
        icon: cat?.icon ?? 'ellipsis-horizontal',
        color: cat?.color ?? Colors.primary,
        total,
        percentage: totalExpense > 0 ? (total / totalExpense) * 100 : 0,
      });
    }

    breakdown.sort((a, b) => b.total - a.total);
    setExpenseByCategory(breakdown);
  }, [db, getMonthlySummary, categories]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const balanceColor =
    summary.balance >= 0 ? Colors.income : Colors.expense;


  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadData} />
      }
    >
      <Card style={styles.summaryCard}>
        <Text style={styles.cardTitle}>Resumen del mes</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Ionicons name="arrow-up-circle" size={20} color={Colors.income} />
            <Text style={styles.summaryLabel}>Ingresos</Text>
            <Text style={[styles.summaryAmount, { color: Colors.income }]}>
              {formatCurrency(summary.totalIncome)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Ionicons name="arrow-down-circle" size={20} color={Colors.expense} />
            <Text style={styles.summaryLabel}>Gastos</Text>
            <Text style={[styles.summaryAmount, { color: Colors.expense }]}>
              {formatCurrency(summary.totalExpense)}
            </Text>
          </View>
        </View>
        <View style={styles.balanceRow}>
          <Text style={styles.balanceLabel}>Balance</Text>
          <Text style={[styles.balanceAmount, { color: balanceColor }]}>
            {formatCurrency(summary.balance)}
          </Text>
        </View>
      </Card>

      {summary.totalExpense > 0 && (
        <Card style={styles.chartCard}>
          <Text style={styles.cardTitle}>Gastos por categoría</Text>
          {expenseByCategory.map((cat) => (
            <View key={cat.categoryId} style={styles.barRow}>
              <View style={styles.barHeader}>
                <View style={styles.barLabel}>
                  <View style={[styles.barDot, { backgroundColor: cat.color }]} />
                  <Text style={styles.barName}>{cat.name}</Text>
                </View>
                <Text style={styles.barAmount}>{formatCurrency(cat.total)}</Text>
              </View>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${cat.percentage}%`,
                      backgroundColor: cat.color,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </Card>
      )}

      {transactions.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="stats-chart-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>Sin datos</Text>
          <Text style={styles.emptySubtitle}>
            Registra transacciones para ver tus estadísticas mensuales
          </Text>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
  },
  summaryCard: {
    marginBottom: 16,
  },
  cardTitle: {
    ...Typography.h3,
    color: Colors.text,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  summaryLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  summaryAmount: {
    ...Typography.h2,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 50,
    backgroundColor: Colors.border,
    marginHorizontal: 12,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  balanceLabel: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text,
  },
  balanceAmount: {
    ...Typography.h3,
    fontWeight: '700',
  },
  chartCard: {
    marginBottom: 16,
  },
  barRow: {
    marginBottom: 14,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  barLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  barDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  barName: {
    ...Typography.bodySmall,
    color: Colors.text,
    fontWeight: '500',
  },
  barAmount: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  barTrack: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 8,
  },
  emptyTitle: {
    ...Typography.h3,
    color: Colors.textMuted,
  },
  emptySubtitle: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
