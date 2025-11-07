import useSWR from "swr";

import {
  Expense,
  createExpense,
  deleteExpense,
  listExpenses,
  updateExpense,
} from "@/lib/api-client";

export type ExpenseFilters = {
  startDate?: string;
  endDate?: string;
  categoryId?: number;
};

export function useExpenses(filters: ExpenseFilters = {}, userId = 1) {
  const queryKey = ["expenses", userId, JSON.stringify(filters)] as const;
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<Expense[]>(queryKey, () => listExpenses(filters, userId));

  return {
    expenses: data ?? [],
    isLoading,
    error,
    async create(input: {
      description: string;
      amount: number;
      spentAt: string;
      categoryId: number;
      notes?: string | null;
    }) {
      const created = await createExpense(input, userId);
      await mutate();
      return created;
    },
    async update(id: number, input: {
      description: string;
      amount: number;
      spentAt: string;
      categoryId: number;
      notes?: string | null;
    }) {
      const updated = await updateExpense(id, input, userId);
      await mutate();
      return updated;
    },
    async remove(id: number) {
      await deleteExpense(id, userId);
      await mutate();
    },
  };
}

