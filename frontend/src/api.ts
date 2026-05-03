export type Role = "admin" | "owner" | "customer";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: string;
};

export type Restaurant = {
  id: number;
  name: string;
  cuisine: string;
  address: string;
  owner_id: number;
};

export type MenuItem = {
  id: number;
  restaurant_id: number;
  name: string;
  category: string;
  description: string;
  image_url: string;
  price: number;
  is_available: boolean;
};

export type Order = {
  id: number;
  customer_id: number;
  restaurant_id: number;
  status: string;
  total: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  created_at: string;
  items: Array<{ id: number; menu_item_id: number; quantity: number; unit_price: number }>;
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

export function realtimeUrl() {
  const base = API_URL.replace(/^http/, "ws").replace(/\/api$/, "");
  return `${base}/api/ws`;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, token?: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new ApiError(response.status, body.detail ?? "Request failed");
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<{ access_token: string }>("/auth/login", undefined, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: { name: string; email: string; password: string; role: Role }) =>
    request<User>("/auth/register", undefined, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: (token: string) => request<User>("/auth/me", token),
  restaurants: () => request<Restaurant[]>("/restaurants"),
  menu: (restaurantId: number) => request<MenuItem[]>(`/restaurants/${restaurantId}/menu`),
  createRestaurant: (token: string, payload: Omit<Restaurant, "id" | "owner_id">) =>
    request<Restaurant>("/restaurants", token, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  createMenuItem: (token: string, restaurantId: number, payload: Omit<MenuItem, "id" | "restaurant_id">) =>
    request<MenuItem>(`/restaurants/${restaurantId}/menu`, token, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateMenuItem: (token: string, restaurantId: number, itemId: number, payload: Partial<Omit<MenuItem, "id" | "restaurant_id">>) =>
    request<MenuItem>(`/restaurants/${restaurantId}/menu/${itemId}`, token, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteMenuItem: (token: string, restaurantId: number, itemId: number) =>
    request<void>(`/restaurants/${restaurantId}/menu/${itemId}`, token, {
      method: "DELETE",
    }),
  orders: (token: string) => request<Order[]>("/orders", token),
  createOrder: (
    token: string,
    payload: {
      restaurant_id: number;
      customer_name: string;
      customer_email: string;
      customer_phone: string;
      delivery_address: string;
      items: Array<{ menu_item_id: number; quantity: number }>;
    }
  ) =>
    request<Order>("/orders", token, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateOrderStatus: (token: string, orderId: number, status: string) =>
    request<Order>(`/orders/${orderId}/status`, token, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  adminStats: (token: string) => request<{ users: number; restaurants: number; orders: number }>("/admin/stats", token),
  users: (token: string) => request<User[]>("/admin/users", token),
};
