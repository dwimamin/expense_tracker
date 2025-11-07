"use client";

import { ExpenseFilters } from "@/hooks/useExpenses";
import { Category } from "@/lib/api-client";

type FiltersBarProps = {
  filters: ExpenseFilters;
  categories: Category[];
  onChange: (filters: ExpenseFilters) => void;
  onReset: () => void;
};

export function FiltersBar({ filters, categories, onChange, onReset }: FiltersBarProps) {
  return (
    <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-700 dark:bg-slate-900">
      <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
        Dari tanggal
        <input
          type="date"
          value={filters.startDate ?? ""}
          onChange={(event) => onChange({ ...filters, startDate: event.target.value })}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
        Sampai tanggal
        <input
          type="date"
          value={filters.endDate ?? ""}
          onChange={(event) => onChange({ ...filters, endDate: event.target.value })}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
        Kategori
        <select
          value={filters.categoryId ?? ""}
          onChange={(event) => onChange({
            ...filters,
            categoryId: event.target.value ? Number(event.target.value) : undefined,
          })}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
        >
          <option value="">Semua kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-end">
        <button
          type="button"
          onClick={onReset}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Reset filter
        </button>
      </div>
    </div>
  );
}

