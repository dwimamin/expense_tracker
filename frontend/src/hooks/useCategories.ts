import useSWR from "swr";

import {
  Category,
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from "@/lib/api-client";

export function useCategories(userId = 1) {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<Category[]>(["categories", userId], () => listCategories(userId));

  return {
    categories: data ?? [],
    isLoading,
    error,
    async create(input: { name: string }) {
      const created = await createCategory(input, userId);
      await mutate();
      return created;
    },
    async update(id: number, input: Partial<Pick<Category, "name" | "isDefault">>) {
      const updated = await updateCategory(id, input, userId);
      await mutate();
      return updated;
    },
    async remove(id: number) {
      await deleteCategory(id, userId);
      await mutate();
    },
  };
}

