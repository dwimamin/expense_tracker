"use client";

import { Expense } from "@/lib/api-client";

type SummaryCardsProps = {
  total: number;
  expenseCount: number;
  averagePerDay: number;
  topExpense?: Expense | null;
};

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
});

export function SummaryCards({ total, expenseCount, averagePerDay, topExpense }: SummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-300">Total Pengeluaran</p>
        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
          {currencyFormatter.format(total)}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-300">Jumlah Transaksi</p>
        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{expenseCount}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-300">Rata-rata / hari</p>
        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
          {currencyFormatter.format(averagePerDay)}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-300">Pengeluaran terbesar</p>
        {topExpense ? (
          <div className="mt-2">
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {currencyFormatter.format(topExpense.amount)}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-300">{topExpense.description}</p>
          </div>
        ) : (
          <p className="mt-2 text-lg font-semibold text-slate-400">-</p>
        )}
      </div>
    </div>
  );
}

