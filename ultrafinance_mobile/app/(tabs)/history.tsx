import { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useDatabase } from '@/hooks/useDatabase';
import { useTransactions } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import { formatCurrency, formatDate } from '@/utils/format';
import type { Transaction } from '@/types/transaction';

export default function HistoryScreen() {
  const router = useRouter();
  const { db, isReady } = useDatabase();
  const { transactions, loading, reload } = useTransactions(db);
  const { categories } = useCategories(db);

  useFocusEffect(
    useCallback(() => {
      if (isReady) reload();
    }, [isReady, reload])
  );

  function getCategory(tx: Transaction) {
    return categories.find((c) => c.id === tx.category_id);
  }

  function renderItem({ item }: { item: Transaction }) {
    const cat = getCategory(item);
    return (
      <TouchableOpacity
        style={styles.item}
        onPress={() => router.push(`/transaction/${item.id}`)}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: (cat?.color ?? Colors.primary) + '20' },
          ]}
        >
          <Ionicons
            name={(cat?.icon ?? 'ellipsis-horizontal') as any}
            size={22}
            color={cat?.color ?? Colors.primary}
          />
        </View>
        <View style={styles.itemInfo}>
          <Text style={styles.itemCategory}>{cat?.name ?? 'Sin categoría'}</Text>
          <Text style={styles.itemDate}>{formatDate(item.date)}</Text>
        </View>
        <Text
          style={[
            styles.itemAmount,
            { color: item.type === 'income' ? Colors.income : Colors.expense },
          ]}
        >
          {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
        </Text>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      </TouchableOpacity>
    );
  }

  if (!isReady) {
    return (
      <View style={styles.center}>
        <Text style={{ color: Colors.textMuted }}>Cargando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={reload} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="list-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>Sin movimientos</Text>
            <Text style={styles.emptySubtitle}>
              Aún no has registrado ninguna transacción
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemCategory: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.text,
  },
  itemDate: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  itemAmount: {
    ...Typography.body,
    fontWeight: '700',
    marginRight: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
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
  },
});
