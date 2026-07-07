import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import type { Category } from '@/types/category';

export interface TransactionFormData {
  category_id: number;
  amount: string;
  type: 'income' | 'expense';
  date: string;
  note: string;
}

interface TransactionFormProps {
  categories: Category[];
  initialData?: TransactionFormData;
  onSave: (data: TransactionFormData) => void;
  saving?: boolean;
}

export default function TransactionForm({
  categories,
  initialData,
  onSave,
  saving,
}: TransactionFormProps) {
  const [type, setType] = useState<'income' | 'expense'>(
    initialData?.type ?? 'expense'
  );
  const [amount, setAmount] = useState(initialData?.amount ?? '');
  const [categoryId, setCategoryId] = useState<number | null>(
    initialData?.category_id ?? null
  );
  const [date, setDate] = useState(initialData?.date ?? today());
  const [note, setNote] = useState(initialData?.note ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredCategories = categories.filter((c) => c.type === type);

  function validate(): boolean {
    const newErrors: Record<string, string> = {};

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = 'Ingresa un monto válido';
    }
    if (!categoryId) {
      newErrors.category = 'Selecciona una categoría';
    }
    if (!date) {
      newErrors.date = 'Selecciona una fecha';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSave() {
    if (!validate() || !categoryId) return;
    onSave({
      type,
      amount,
      category_id: categoryId,
      date,
      note,
    });
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.typeSelector}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            type === 'expense' && styles.typeButtonActive,
            type === 'expense' && { backgroundColor: Colors.expense + '15' },
          ]}
          onPress={() => {
            setType('expense');
            setCategoryId(null);
          }}
        >
          <Ionicons
            name="arrow-down-circle-outline"
            size={22}
            color={type === 'expense' ? Colors.expense : Colors.textMuted}
          />
          <Text
            style={[
              styles.typeButtonText,
              type === 'expense' && { color: Colors.expense, fontWeight: '600' },
            ]}
          >
            Gasto
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.typeButton,
            type === 'income' && styles.typeButtonActive,
            type === 'income' && { backgroundColor: Colors.income + '15' },
          ]}
          onPress={() => {
            setType('income');
            setCategoryId(null);
          }}
        >
          <Ionicons
            name="arrow-up-circle-outline"
            size={22}
            color={type === 'income' ? Colors.income : Colors.textMuted}
          />
          <Text
            style={[
              styles.typeButtonText,
              type === 'income' && { color: Colors.income, fontWeight: '600' },
            ]}
          >
            Ingreso
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Monto</Text>
        <TextInput
          style={[styles.amountInput, errors.amount ? styles.inputError : undefined]}
          placeholder="$0.00"
          placeholderTextColor={Colors.textMuted}
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
        />
        {errors.amount ? (
          <Text style={styles.errorText}>{errors.amount}</Text>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Categoría</Text>
        <View style={styles.categoryGrid}>
          {filteredCategories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryItem,
                categoryId === cat.id && {
                  borderColor: cat.color,
                  backgroundColor: cat.color + '15',
                },
              ]}
              onPress={() => setCategoryId(cat.id)}
            >
              <Ionicons name={cat.icon as any} size={24} color={cat.color} />
              <Text style={styles.categoryName} numberOfLines={1}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.category ? (
          <Text style={styles.errorText}>{errors.category}</Text>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Fecha</Text>
        <TextInput
          style={[styles.input, errors.date ? styles.inputError : undefined]}
          placeholder="AAAA-MM-DD"
          placeholderTextColor={Colors.textMuted}
          value={date}
          onChangeText={setDate}
        />
        {errors.date ? (
          <Text style={styles.errorText}>{errors.date}</Text>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Nota (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Agrega una nota..."
          placeholderTextColor={Colors.textMuted}
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Guardando...' : 'Guardar'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  typeButtonActive: {
    borderColor: 'transparent',
  },
  typeButtonText: {
    ...Typography.bodySmall,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  label: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  amountInput: {
    ...Typography.amount,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: Colors.text,
    textAlign: 'center',
  },
  input: {
    ...Typography.body,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: Colors.text,
  },
  inputError: {
    borderColor: Colors.expense,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.expense,
    marginTop: 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryItem: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: 4,
  },
  categoryName: {
    ...Typography.caption,
    color: Colors.text,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 40,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.surface,
  },
});
