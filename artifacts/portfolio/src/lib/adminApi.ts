const BASE = "/api";

function authHeaders(): HeadersInit {
  const token = localStorage.getItem("portfolio_admin_token");
  return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

export function getAuthHeaders(): HeadersInit {
  return authHeaders();
}

export async function adminLogin(password: string): Promise<string> {
  const res = await fetch(`${BASE}/portfolio-admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) throw new Error((await res.json() as { error: string }).error);
  return ((await res.json()) as { token: string }).token;
}

export async function adminGetStats(): Promise<{ totalMessages: number; unreadMessages: number; mongoConnected: boolean }> {
  const res = await fetch(`${BASE}/portfolio-admin/stats`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Unauthorized");
  return res.json() as Promise<{ totalMessages: number; unreadMessages: number; mongoConnected: boolean }>;
}

export async function adminGetContent(): Promise<Record<string, unknown>> {
  const res = await fetch(`${BASE}/portfolio-admin/content`, { headers: authHeaders() });
  if (!res.ok) throw new Error((await res.json() as { error: string }).error);
  return res.json() as Promise<Record<string, unknown>>;
}

export async function adminSaveContent(section: string, data: unknown): Promise<void> {
  const res = await fetch(`${BASE}/portfolio-admin/content/${section}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error((await res.json() as { error: string }).error);
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  receivedAt: string;
  read: boolean;
}

export async function adminGetMessages(): Promise<ContactMessage[]> {
  const res = await fetch(`${BASE}/portfolio-admin/messages`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Unauthorized");
  return res.json() as Promise<ContactMessage[]>;
}

export async function adminMarkRead(id: number, read: boolean): Promise<void> {
  await fetch(`${BASE}/portfolio-admin/messages/${id}/read`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ read }),
  });
}

export async function adminDeleteMessage(id: number): Promise<void> {
  await fetch(`${BASE}/portfolio-admin/messages/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
}

export const adminApi = {
  getContent: adminGetContent,
  saveContent: adminSaveContent,
  getStats: adminGetStats,
  getMessages: adminGetMessages,
  markRead: adminMarkRead,
  deleteMessage: adminDeleteMessage,
};
