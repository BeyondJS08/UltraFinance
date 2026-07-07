import { useRouter } from 'expo-router';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import TransactionForm, {
  type TransactionFormData,
} from '@/components/transactions/TransactionForm';
import { useDatabase } from '@/hooks/useDatabase';
import { useCategories } from '@/hooks/useCategories';
import { useTransactions } from '@/hooks/useTransactions';
import { Colors } from '@/constants/Colors';

export default function AddTransactionScreen() {
  const router = useRouter();
  const { db, isReady } = useDatabase();
  const { categories, loading: catsLoading } = useCategories(db);
  const { add, loading: txLoading } = useTransactions(db);

  async function handleSave(data: TransactionFormData) {
    const id = await add({
      category_id: data.category_id,
      amount: parseFloat(data.amount),
      type: data.type,
      date: data.date,
      note: data.note || undefined,
    });

    if (id !== null) {
      router.back();
    }
  }

  if (!isReady || catsLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <TransactionForm
      categories={categories}
      onSave={handleSave}
      saving={txLoading}
    />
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
