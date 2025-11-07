"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";

import { Category, Expense } from "@/lib/api-client";

export type ExpenseFormValues = {
  description: string;
  amount: number;
  spentAt: string;
  categoryId: number;
  notes?: string | null;
};

type ExpenseFormProps = {
  categories: Category[];
  onSubmit: (values: ExpenseFormValues) => Promise<void> | void;
  onCancel?: () => void;
  initialExpense?: Expense | null;
  isSubmitting?: boolean;
};

const emptyForm = (): ExpenseFormValues => ({
  description: "",
  amount: 0,
  spentAt: new Date().toISOString().slice(0, 10),
  categoryId: 0,
  notes: "",
});

function getInitialValues(categories: Category[], initialExpense?: Expense | null) {
  if (initialExpense) {
    return {
      description: initialExpense.description,
      amount: initialExpense.amount,
      spentAt: initialExpense.spentAt.slice(0, 10),
      categoryId: initialExpense.categoryId,
      notes: initialExpense.notes ?? "",
    } satisfies ExpenseFormValues;
  }

  const base = emptyForm();
  return {
    ...base,
    categoryId: categories[0]?.id ?? 0,
  } satisfies ExpenseFormValues;
}

export function ExpenseForm({
  categories,
  onSubmit,
  onCancel,
  initialExpense,
  isSubmitting = false,
}: ExpenseFormProps) {
  const initialForm = useMemo(
    () => getInitialValues(categories, initialExpense),
    [categories, initialExpense],
  );
  const [form, setForm] = useState<ExpenseFormValues>(() => initialForm);
  const [error, setError] = useState<string | null>(null);

  function handleChange<T extends keyof ExpenseFormValues>(key: T, value: ExpenseFormValues[T]) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
    if (error) {
      setError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: ExpenseFormValues = {
      ...form,
      amount: Number(form.amount),
      notes: form.notes ? form.notes : null,
    };

    if (!payload.categoryId) {
      setError("Silakan pilih kategori terlebih dahulu.");
      return;
    }

    await onSubmit(payload);
    if (!initialExpense) {
      setForm(getInitialValues(categories));
    }
  }

  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Add Expense</h2>
        <p className="mt-2">
          Belum ada kategori tersedia. Silakan buat kategori terlebih dahulu sebelum menambahkan pengeluaran.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        {initialExpense ? "Edit Expense" : "Add Expense"}
      </h2>
      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          Description
          <input
            required
            value={form.description}
            onChange={(event) => handleChange("description", event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
            placeholder="e.g., Grocery shopping"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          Amount
          <input
            required
            type="number"
            min={0}
            step="0.01"
            value={form.amount}
            onChange={(event) => handleChange("amount", Number(event.target.value))}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          Date
          <input
            required
            type="date"
            value={form.spentAt}
            onChange={(event) => handleChange("spentAt", event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          Category
          <select
            required
            value={form.categoryId}
            onChange={(event) => handleChange("categoryId", Number(event.target.value))}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
        Notes
        <textarea
          value={form.notes ?? ""}
          onChange={(event) => handleChange("notes", event.target.value)}
          className="min-h-[80px] rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
          placeholder="Optional notes"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting || categories.length === 0 || !form.categoryId}
          className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? "Saving..." : initialExpense ? "Update Expense" : "Save Expense"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

