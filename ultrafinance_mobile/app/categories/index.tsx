import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import Button from '@/components/ui/Button';
import { useDatabase } from '@/hooks/useDatabase';
import { useCategories } from '@/hooks/useCategories';

const CATEGORY_ICONS = [
  'cash', 'briefcase', 'trending-up', 'fast-food', 'car', 'home',
  'flash', 'medkit', 'game-controller', 'book', 'shirt', 'ellipsis-horizontal',
  'gift', 'airplane', 'fitness', 'water', 'phone-portrait', 'school',
  'cart', 'restaurant', 'paw', 'rose', 'construct', 'globe',
];

const CATEGORY_COLORS = [
  '#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#F59E0B', '#6366F1',
  '#EC4899', '#14B8A6', '#F97316', '#06B6D4', '#A855F7', '#6B7280',
  '#84CC16', '#0EA5E9', '#D946EF', '#22C55E', '#E11D48', '#2563EB',
];

export default function CategoriesScreen() {
  const { db, isReady } = useDatabase();
  const { categories, loading, add, update, remove, reload, getTransactionCount } =
    useCategories(db);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('ellipsis-horizontal');
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);
  const [type, setType] = useState<'income' | 'expense'>('expense');

  useFocusEffect(
    useCallback(() => {
      if (isReady) reload();
    }, [isReady, reload])
  );

  function openCreate(typeFilter: 'income' | 'expense') {
    setEditingId(null);
    setName('');
    setSelectedIcon('ellipsis-horizontal');
    setSelectedColor(CATEGORY_COLORS[0]);
    setType(typeFilter);
    setModalVisible(true);
  }

  function openEdit(cat: { id: number; name: string; icon: string; color: string; type: 'income' | 'expense' }) {
    setEditingId(cat.id);
    setName(cat.name);
    setSelectedIcon(cat.icon);
    setSelectedColor(cat.color);
    setType(cat.type);
    setModalVisible(true);
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre de la categoría es obligatorio');
      return;
    }

    const data = { name: name.trim(), icon: selectedIcon, color: selectedColor, type };

    if (editingId) {
      await update(editingId, data);
    } else {
      await add(data);
    }

    setModalVisible(false);
  }

  async function handleDelete(id: number) {
    const count = await getTransactionCount(id);
    if (count > 0) {
      Alert.alert(
        'No se puede eliminar',
        `Esta categoría tiene ${count} transacción(es) asociada(s). Elimínalas primero.`
      );
      return;
    }

    Alert.alert('Eliminar categoría', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => remove(id) },
    ]);
  }

  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  function renderSection(title: string, data: typeof categories, typeFilter: 'income' | 'expense') {
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <TouchableOpacity onPress={() => openCreate(typeFilter)}>
            <Ionicons name="add-circle" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>
        {data.length === 0 ? (
          <Text style={styles.emptyText}>Sin categorías</Text>
        ) : (
          data.map((cat) => (
            <View key={cat.id} style={styles.categoryItem}>
              <View style={[styles.iconBox, { backgroundColor: cat.color + '20' }]}>
                <Ionicons name={cat.icon as any} size={20} color={cat.color} />
              </View>
              <Text style={styles.categoryName}>{cat.name}</Text>
              <View style={styles.categoryActions}>
                <TouchableOpacity onPress={() => openEdit(cat)} style={styles.actionBtn}>
                  <Ionicons name="pencil" size={18} color={Colors.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(cat.id)} style={styles.actionBtn}>
                  <Ionicons name="trash-outline" size={18} color={Colors.expense} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={[0]}
        renderItem={() => (
          <>
            {renderSection('Ingresos', incomeCategories, 'income')}
            {renderSection('Gastos', expenseCategories, 'expense')}
          </>
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={reload} />
        }
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Editar categoría' : 'Nueva categoría'}
            </Text>

            <Text style={styles.label}>Nombre</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Nombre de la categoría"
              placeholderTextColor={Colors.textMuted}
            />

            <Text style={styles.label}>Tipo</Text>
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[styles.typeBtn, type === 'expense' && styles.typeBtnActive]}
                onPress={() => setType('expense')}
              >
                <Text style={[styles.typeBtnText, type === 'expense' && { color: Colors.expense }]}>
                  Gasto
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, type === 'income' && styles.typeBtnActive]}
                onPress={() => setType('income')}
              >
                <Text style={[styles.typeBtnText, type === 'income' && { color: Colors.income }]}>
                  Ingreso
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Color</Text>
            <View style={styles.colorGrid}>
              {CATEGORY_COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorItem,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              ))}
            </View>

            <Text style={styles.label}>Icono</Text>
            <View style={styles.iconGrid}>
              {CATEGORY_ICONS.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconItem,
                    { backgroundColor: selectedColor + '15' },
                    selectedIcon === icon && { borderColor: selectedColor, borderWidth: 2 },
                  ]}
                  onPress={() => setSelectedIcon(icon)}
                >
                  <Ionicons name={icon as any} size={22} color={selectedColor} />
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <Button title="Cancelar" onPress={() => setModalVisible(false)} variant="secondary" />
              <View style={{ width: 12 }} />
              <Button title="Guardar" onPress={handleSave} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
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
  emptyText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingVertical: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryName: {
    ...Typography.body,
    fontWeight: '500',
    color: Colors.text,
    flex: 1,
  },
  categoryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    padding: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  modalTitle: {
    ...Typography.h2,
    color: Colors.text,
    marginBottom: 20,
  },
  label: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    ...Typography.body,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: Colors.text,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  typeBtnActive: {
    borderColor: 'transparent',
    backgroundColor: '#F3F4F6',
  },
  typeBtnText: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorItem: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  colorSelected: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: Colors.text,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconItem: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 24,
  },
});
