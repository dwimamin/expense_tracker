"use client";

import { useMemo, useState } from "react";
import {
  differenceInCalendarDays,
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
} from "date-fns";

import { CategoryManager } from "@/components/CategoryManager";
import { ExpenseForm, type ExpenseFormValues } from "@/components/ExpenseForm";
import { ExpenseTable } from "@/components/ExpenseTable";
import { FiltersBar } from "@/components/FiltersBar";
import { SummaryCards } from "@/components/SummaryCards";
import { useCategories } from "@/hooks/useCategories";
import { ExpenseFilters, useExpenses } from "@/hooks/useExpenses";
import type { Expense } from "@/lib/api-client";

const today = new Date();
const defaultFilters: ExpenseFilters = {
  startDate: format(startOfMonth(today), "yyyy-MM-dd"),
  endDate: format(endOfMonth(today), "yyyy-MM-dd"),
};

export default function Home() {
  const userId = 1;
  const [filters, setFilters] = useState<ExpenseFilters>(defaultFilters);
  const { categories, isLoading: isLoadingCategories, error: categoriesError, create, remove } =
    useCategories(userId);
  const {
    expenses,
    isLoading: isLoadingExpenses,
    error: expensesError,
    create: createExpense,
    update: updateExpense,
    remove: deleteExpense,
  } = useExpenses(filters, userId);

  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const summary = useMemo(() => {
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const count = expenses.length;
    let average = 0;

    if (filters.startDate && filters.endDate) {
      const days = Math.max(
        1,
        differenceInCalendarDays(parseISO(filters.endDate), parseISO(filters.startDate)) + 1,
      );
      average = total / days;
    }

    const topExpense = expenses.reduce<Expense | null>((highest, current) => {
      if (!highest || current.amount > highest.amount) {
        return current;
      }
      return highest;
    }, null);

    return { total, count, average, topExpense };
  }, [expenses, filters.endDate, filters.startDate]);

  async function handleExpenseSubmit(values: ExpenseFormValues) {
    setIsSaving(true);
    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, values);
        setEditingExpense(null);
      } else {
        await createExpense(values);
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteExpense(expense: Expense) {
    setDeletingId(expense.id);
    try {
      await deleteExpense(expense.id);
    } finally {
      setDeletingId(null);
    }
  }

  const isLoading = isLoadingCategories || isLoadingExpenses;

  return (
    <div className="min-h-screen bg-slate-100 pb-12 pt-6 dark:bg-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 md:px-8">
        <header className="flex flex-col gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 p-8 text-white shadow-lg">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-white/80">Simple Expense Tracker</p>
              <h1 className="text-3xl font-bold md:text-4xl">Kelola Pengeluaran Anda</h1>
            </div>
            <p className="text-sm text-white/80">
              Periode aktif: {filters.startDate ? filters.startDate : "-"} s/d {filters.endDate ? filters.endDate : "-"}
            </p>
          </div>
          <p className="max-w-2xl text-sm text-white/80">
            Catat pengeluaran, atur kategori, dan pantau pola belanja dengan tampilan responsif yang mudah digunakan.
          </p>
        </header>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-xl bg-white/60 shadow-sm dark:bg-slate-900/50"
              />
            ))}
          </div>
        )}

        {!isLoading && (categoriesError || expensesError) && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            {categoriesError?.message ?? expensesError?.message ?? "Terjadi kesalahan saat memuat data."}
          </div>
        )}

        {!isLoading && !categoriesError && !expensesError && (
          <SummaryCards
            total={summary.total}
            expenseCount={summary.count}
            averagePerDay={summary.average}
            topExpense={summary.topExpense}
          />
        )}

        <FiltersBar
          filters={filters}
          categories={categories}
          onChange={setFilters}
          onReset={() => setFilters(defaultFilters)}
        />

        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <div className="space-y-6">
            <ExpenseForm
              key={
                editingExpense
                  ? `edit-${editingExpense.id}`
                  : `create-${categories.map((category) => category.id).join("-")}`
              }
              categories={categories}
              onSubmit={handleExpenseSubmit}
              onCancel={editingExpense ? () => setEditingExpense(null) : undefined}
              initialExpense={editingExpense}
              isSubmitting={isSaving}
            />

            <ExpenseTable
              expenses={expenses}
              onEdit={setEditingExpense}
              onDelete={handleDeleteExpense}
              deletingId={deletingId}
            />
          </div>

          <CategoryManager
            categories={categories}
            onCreate={create}
            onDelete={remove}
          />
        </div>
      </div>
    </div>
  );
}
