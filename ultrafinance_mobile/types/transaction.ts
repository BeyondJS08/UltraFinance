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
