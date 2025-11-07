"use client";

import { Expense } from "@/lib/api-client";

type ExpenseTableProps = {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  deletingId?: number | null;
};

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
});

export function ExpenseTable({ expenses, onEdit, onDelete, deletingId }: ExpenseTableProps) {
  if (!expenses.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
        Belum ada data pengeluaran untuk rentang tanggal ini.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
        <thead className="bg-slate-50 text-sm uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          <tr>
            <th className="px-4 py-3 text-left">Tanggal</th>
            <th className="px-4 py-3 text-left">Deskripsi</th>
            <th className="px-4 py-3 text-left">Kategori</th>
            <th className="px-4 py-3 text-right">Jumlah</th>
            <th className="px-4 py-3 text-left">Catatan</th>
            <th className="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-sm dark:divide-slate-700">
          {expenses.map((expense) => (
            <tr key={expense.id} className="hover:bg-slate-50 transition dark:hover:bg-slate-800/60">
              <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                {new Date(expense.spentAt).toLocaleDateString("id-ID")}
              </td>
              <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                {expense.description}
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                {expense.category?.name ?? "-"}
              </td>
              <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100">
                {currencyFormatter.format(expense.amount)}
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                {expense.notes ?? "-"}
              </td>
              <td className="flex items-center justify-end gap-2 px-4 py-3">
                <button
                  type="button"
                  onClick={() => onEdit(expense)}
                  className="rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(expense)}
                  disabled={deletingId === expense.id}
                  className="rounded-md bg-rose-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-rose-300"
                >
                  {deletingId === expense.id ? "Menghapus..." : "Hapus"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

