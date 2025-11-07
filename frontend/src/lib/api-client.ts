const envBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

const API_BASE_URL = envBaseUrl && /^https?:\/\//.test(envBaseUrl)
  ? envBaseUrl.replace(/\/$/, "")
  : "http://localhost:8080/api";

export type User = {
  id: number;
  name: string;
  email: string;
};

export type Category = {
  id: number;
  name: string;
  userId: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Expense = {
  id: number;
  description: string;
  amount: number;
  spentAt: string;
  notes?: string | null;
  categoryId: number;
  userId: number;
  category?: Category;
  createdAt: string;
  updatedAt: string;
};

type RequestInitWithBody = Omit<RequestInit, "body"> & { body?: unknown };

async function apiFetch<TResponse>(
  path: string,
  init: RequestInitWithBody = {},
  userId = 1,
): Promise<TResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...init.headers,
    "X-User-ID": `${userId}`,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || response.statusText);
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}

export function listCategories(userId?: number) {
  return apiFetch<Category[]>("/categories", undefined, userId);
}

export function createCategory(data: Pick<Category, "name">, userId?: number) {
  return apiFetch<Category>(
    "/categories",
    { method: "POST", body: data },
    userId,
  );
}

export function updateCategory(
  id: number,
  data: Partial<Pick<Category, "name" | "isDefault">>,
  userId?: number,
) {
  return apiFetch<Category>(
    `/categories/${id}`,
    { method: "PUT", body: data },
    userId,
  );
}

export function deleteCategory(id: number, userId?: number) {
  return apiFetch<void>(
    `/categories/${id}`,
    { method: "DELETE" },
    userId,
  );
}

type ExpensePayload = {
  description: string;
  amount: number;
  spentAt: string;
  categoryId: number;
  notes?: string | null;
};

export function listExpenses(
  params: { startDate?: string; endDate?: string; categoryId?: number } = {},
  userId?: number,
) {
  const query = new URLSearchParams();
  if (params.startDate) query.set("startDate", params.startDate);
  if (params.endDate) query.set("endDate", params.endDate);
  if (params.categoryId) query.set("categoryId", String(params.categoryId));

  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiFetch<Expense[]>(`/expenses${suffix}`, undefined, userId);
}

export function createExpense(data: ExpensePayload, userId?: number) {
  return apiFetch<Expense>(
    "/expenses",
    { method: "POST", body: data },
    userId,
  );
}

export function updateExpense(id: number, data: ExpensePayload, userId?: number) {
  return apiFetch<Expense>(
    `/expenses/${id}`,
    { method: "PUT", body: data },
    userId,
  );
}

export function deleteExpense(id: number, userId?: number) {
  return apiFetch<void>(
    `/expenses/${id}`,
    { method: "DELETE" },
    userId,
  );
}

export function listUsers() {
  return apiFetch<User[]>("/users");
}

export function createUser(data: Pick<User, "name" | "email">) {
  return apiFetch<User>("/users", { method: "POST", body: data });
}

