"use client";

import type { FormEvent } from "react";
import { useState } from "react";

import { Category } from "@/lib/api-client";

type CategoryManagerProps = {
  categories: Category[];
  onCreate: (input: { name: string }) => Promise<void> | void;
  onDelete: (id: number) => Promise<void> | void;
};

export function CategoryManager({ categories, onCreate, onDelete }: CategoryManagerProps) {
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    await onCreate({ name: name.trim() });
    setName("");
    setIsSubmitting(false);
  }

  async function handleDelete(id: number) {
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Kategori</h2>
          <p className="text-sm text-slate-500 dark:text-slate-300">
            Kelola kategori untuk mengelompokkan pengeluaran.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nama kategori baru"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800"
          required
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? "Menyimpan..." : "Tambah"}
        </button>
      </form>

      <ul className="space-y-3">
        {categories.map((category) => (
          <li
            key={category.id}
            className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{category.name}</p>
              {category.isDefault && (
                <span className="mt-1 inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-200">
                  Default
                </span>
              )}
            </div>
            {!category.isDefault && (
              <button
                type="button"
                onClick={() => handleDelete(category.id)}
                disabled={deletingId === category.id}
                className="rounded-md bg-rose-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-rose-300"
              >
                {deletingId === category.id ? "Menghapus..." : "Hapus"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

