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
