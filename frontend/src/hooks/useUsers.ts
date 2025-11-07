import useSWR from "swr";

import { User, createUser, listUsers } from "@/lib/api-client";

export function useUsers() {
  const { data, error, isLoading, mutate } = useSWR<User[]>("users", listUsers);

  return {
    users: data ?? [],
    isLoading,
    error,
    async create(input: { name: string; email: string }) {
      const created = await createUser(input);
      await mutate();
      return created;
    },
  };
}

