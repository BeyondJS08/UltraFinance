import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import Card from '@/components/ui/Card';
import { useDatabase } from '@/hooks/useDatabase';
import { useTransactions } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import { formatCurrency } from '@/utils/format';

export default function HomeScreen() {
  const router = useRouter();
  const { db, isReady } = useDatabase();
  const { transactions, loading: txLoading, getMonthlySummary } = useTransactions(db);
  const { categories } = useCategories(db);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });

  const loadSummary = useCallback(async () => {
    if (!db) return;
    const s = await getMonthlySummary();
    setSummary(s);
  }, [db, getMonthlySummary]);

  useFocusEffect(
    useCallback(() => {
      loadSummary();
    }, [loadSummary])
  );

  const balanceColor =
    summary.balance >= 0 ? Colors.income : Colors.expense;

  if (!isReady) {
    return (
      <View style={styles.center}>
        <Text style={{ color: Colors.textMuted }}>Cargando...</Text>
      </View>
    );
  }

  const recentTransactions = transactions.slice(0, 5);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={txLoading} onRefresh={loadSummary} />
      }
    >
      <Card style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Balance del mes</Text>
        <Text style={[styles.balanceAmount, { color: balanceColor }]}>
          {formatCurrency(summary.balance)}
        </Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Ionicons name="arrow-up-circle" size={18} color={Colors.income} />
            <Text style={styles.summaryLabel}>Ingresos</Text>
            <Text style={[styles.summaryValue, { color: Colors.income }]}>
              {formatCurrency(summary.totalIncome)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Ionicons name="arrow-down-circle" size={18} color={Colors.expense} />
            <Text style={styles.summaryLabel}>Gastos</Text>
            <Text style={[styles.summaryValue, { color: Colors.expense }]}>
              {formatCurrency(summary.totalExpense)}
            </Text>
          </View>
        </View>
      </Card>

      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/transaction/add')}
        >
          <Ionicons name="add-circle" size={28} color={Colors.surface} />
          <Text style={styles.addButtonText}>Nueva transacción</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Movimientos recientes</Text>
        {transactions.length > 0 && (
          <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
            <Text style={styles.seeAll}>Ver todo</Text>
          </TouchableOpacity>
        )}
      </View>

      {recentTransactions.length === 0 ? (
        <Card>
          <View style={styles.emptyState}>
            <Ionicons name="wallet-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>Sin movimientos</Text>
            <Text style={styles.emptySubtitle}>
              Presiona {'"Nueva transacción"'} para registrar tu primer gasto o ingreso
            </Text>
          </View>
        </Card>
      ) : (
        recentTransactions.map((tx) => {
          const cat = categories.find((c) => c.id === tx.category_id);
          return (
            <TouchableOpacity
              key={tx.id}
              style={styles.transactionItem}
              onPress={() => router.push(`/transaction/${tx.id}`)}
            >
              <View
                style={[
                  styles.transactionIcon,
                  { backgroundColor: (cat?.color ?? Colors.primary) + '20' },
                ]}
              >
                <Ionicons
                  name={(cat?.icon ?? 'ellipsis-horizontal') as any}
                  size={22}
                  color={cat?.color ?? Colors.primary}
                />
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionCategory}>{cat?.name ?? 'Sin categoría'}</Text>
                <Text style={styles.transactionDate}>
                  {tx.note ? tx.note : new Date(tx.date + 'T00:00:00').toLocaleDateString('es-MX')}
                </Text>
              </View>
              <Text
                style={[
                  styles.transactionAmount,
                  { color: tx.type === 'income' ? Colors.income : Colors.expense },
                ]}
              >
                {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
              </Text>
            </TouchableOpacity>
          );
        })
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  balanceCard: {
    marginBottom: 16,
  },
  balanceLabel: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  balanceAmount: {
    ...Typography.amount,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  summaryValue: {
    ...Typography.body,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.border,
    marginHorizontal: 8,
  },
  quickActions: {
    marginBottom: 24,
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonText: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.surface,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.text,
  },
  seeAll: {
    ...Typography.bodySmall,
    color: Colors.primary,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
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
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionCategory: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text,
  },
  transactionDate: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  transactionAmount: {
    ...Typography.body,
    fontWeight: '700',
  },
});
