import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import Button from '@/components/ui/Button';
import TransactionForm, {
  type TransactionFormData,
} from '@/components/transactions/TransactionForm';
import { useDatabase } from '@/hooks/useDatabase';
import { useCategories } from '@/hooks/useCategories';
import { useTransactions } from '@/hooks/useTransactions';
import { formatCurrency, formatDate } from '@/utils/format';
import * as queries from '@/db/queries';
import type { Transaction } from '@/types/transaction';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { db, isReady } = useDatabase();
  const { categories } = useCategories(db);
  const { update, remove } = useTransactions(db);

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const loadTransaction = useCallback(async () => {
    if (!db || !id) return;
    try {
      const tx = await queries.getTransactionWithCategory(
        db,
        parseInt(id, 10)
      );
      setTransaction(tx as any);
    } catch (e) {
      console.error('Error al cargar transacción:', e);
    } finally {
      setLoading(false);
    }
  }, [db, id]);

  useEffect(() => {
    loadTransaction();
  }, [loadTransaction]);

  async function handleSave(data: TransactionFormData) {
    if (!id || !db) return;
    await update(parseInt(id, 10), {
      category_id: data.category_id,
      amount: parseFloat(data.amount),
      type: data.type,
      date: data.date,
      note: data.note || undefined,
    });
    setEditing(false);
    loadTransaction();
  }

  function handleDelete() {
    Alert.alert(
      'Eliminar transacción',
      '¿Estás seguro de eliminar esta transacción? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (!id || !db) return;
            await remove(parseInt(id, 10));
            router.back();
          },
        },
      ]
    );
  }

  if (loading || !isReady) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!transaction) {
    return (
      <View style={styles.center}>
        <Text style={{ color: Colors.textMuted }}>Transacción no encontrada</Text>
      </View>
    );
  }

  const cat = categories.find((c) => c.id === transaction.category_id);
  const initialFormData: TransactionFormData = {
    category_id: transaction.category_id,
    amount: String(transaction.amount),
    type: transaction.type,
    date: transaction.date,
    note: transaction.note ?? '',
  };

  if (editing) {
    return (
      <>
        <Stack.Screen options={{ title: 'Editar transacción' }} />
        <TransactionForm
          categories={categories}
          initialData={initialFormData}
          onSave={handleSave}
        />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Detalle' }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.headerCard}>
          <View
            style={[
              styles.bigIcon,
              { backgroundColor: (cat?.color ?? Colors.primary) + '20' },
            ]}
          >
            <Ionicons
              name={(cat?.icon ?? 'ellipsis-horizontal') as any}
              size={40}
              color={cat?.color ?? Colors.primary}
            />
          </View>
          <Text style={styles.categoryName}>{cat?.name ?? 'Sin categoría'}</Text>
          <Text
            style={[
              styles.amount,
              {
                color:
                  transaction.type === 'income'
                    ? Colors.income
                    : Colors.expense,
              },
            ]}
          >
            {transaction.type === 'income' ? '+' : '-'}
            {formatCurrency(transaction.amount)}
          </Text>
          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor:
                  (transaction.type === 'income'
                    ? Colors.income
                    : Colors.expense) + '15',
              },
            ]}
          >
            <Text
              style={[
                styles.typeBadgeText,
                {
                  color:
                    transaction.type === 'income'
                      ? Colors.income
                      : Colors.expense,
                },
              ]}
            >
              {transaction.type === 'income' ? 'Ingreso' : 'Gasto'}
            </Text>
          </View>
        </View>

        <View style={styles.detailSection}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Fecha</Text>
            <Text style={styles.detailValue}>
              {formatDate(transaction.date)}
            </Text>
          </View>
          {transaction.note ? (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Nota</Text>
              <Text style={styles.detailValue}>{transaction.note}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.actions}>
          <Button
            title="Editar"
            onPress={() => setEditing(true)}
            variant="secondary"
          />
          <View style={{ height: 12 }} />
          <Button
            title="Eliminar"
            onPress={handleDelete}
            variant="danger"
          />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  headerCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  bigIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    ...Typography.h3,
    color: Colors.text,
    marginBottom: 8,
  },
  amount: {
    ...Typography.h1,
    fontWeight: '700',
    marginBottom: 12,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeBadgeText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  detailSection: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  detailLabel: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    flex: 1,
  },
  detailValue: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  actions: {
    marginTop: 8,
  },
});
