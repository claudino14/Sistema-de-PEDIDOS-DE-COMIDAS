export type User = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "customer" | string;
  phone: string | null;
  address: string | null;
};

export type MenuItem = {
  id: number;
  namePt: string;
  nameEn: string;
  descriptionPt: string;
  descriptionEn: string;
  category: string;
  priceCents: number;
  imageUrl: string | null;
  available: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OrderItem = {
  id: number;
  orderId: number;
  menuItemId: number | null;
  itemName: string;
  quantity: number;
  unitPriceCents: number;
};

export type Order = {
  id: number;
  userId: number;
  customerName: string;
  address: string;
  phone: string;
  status: string;
  totalCents: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
};

export type ExternalMeal = {
  id: string;
  name: string;
  category: string;
  area: string;
  imageUrl: string | null;
  sourceUrl: string;
};

type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

export type MenuPayload = {
  namePt: string;
  nameEn: string;
  descriptionPt: string;
  descriptionEn: string;
  category: string;
  priceCents: number;
  imageUrl?: string;
  available: boolean;
};

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === "object" && payload !== null && "error" in payload ? String(payload.error) : "Erro na operação.";
    throw new Error(message);
  }

  return payload as T;
}

export const api = {
  me: () => apiFetch<{ user: User | null }>("/api/auth/me"),
  register: (payload: RegisterPayload) => apiFetch<{ user: User }>("/api/auth/register", { method: "POST", body: payload }),
  login: (payload: LoginPayload) => apiFetch<{ user: User }>("/api/auth/login", { method: "POST", body: payload }),
  logout: () => apiFetch<{ ok: true }>("/api/auth/logout", { method: "POST" }),
  forgotPassword: (email: string) => apiFetch<{ message: string; resetToken?: string }>("/api/auth/forgot-password", { method: "POST", body: { email } }),
  resetPassword: (token: string, password: string) => apiFetch<{ message: string }>("/api/auth/reset-password", { method: "POST", body: { token, password } }),
  listMenu: () => apiFetch<{ items: MenuItem[] }>("/api/menu"),
  createMenuItem: (payload: MenuPayload) => apiFetch<{ item: MenuItem }>("/api/menu", { method: "POST", body: payload }),
  updateMenuItem: (id: number, payload: Partial<MenuPayload>) => apiFetch<{ item: MenuItem }>(`/api/menu/${id}`, { method: "PATCH", body: payload }),
  deleteMenuItem: (id: number) => apiFetch<{ ok: true }>(`/api/menu/${id}`, { method: "DELETE" }),
  listOrders: () => apiFetch<{ orders: Order[] }>("/api/orders"),
  createOrder: (payload: { address: string; phone: string; notes?: string; items: Array<{ menuItemId: number; quantity: number }> }) =>
    apiFetch<{ order: Order }>("/api/orders", { method: "POST", body: payload }),
  updateOrderStatus: (id: number, status: string) => apiFetch<{ order: Order }>(`/api/orders/${id}`, { method: "PATCH", body: { status } }),
  deleteOrder: (id: number) => apiFetch<{ ok: true }>(`/api/orders/${id}`, { method: "DELETE" }),
  getMealSuggestion: () => apiFetch<{ meal: ExternalMeal }>("/api/external/meal"),
};
