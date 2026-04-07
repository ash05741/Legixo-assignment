import type { ICase, ITask, IDashboardSummary, CaseFormData, TaskFormData, UserRole } from "../types";

const API_BASE = "http://localhost:8000";

let currentRole: UserRole = "Admin";

export const setRole = (role: UserRole) => {
  currentRole = role;
};

export const getRole = (): UserRole => currentRole;

const headers = (): HeadersInit => ({
  "Content-Type": "application/json",
  "X-User-Role": currentRole,
});

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
};

// ── Cases ───────────────────────────────────────────────
export const fetchCases = async (params?: {
  search?: string;
  stage?: string;
  startDate?: string;
  endDate?: string;
}): Promise<ICase[]> => {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.stage) query.set("stage", params.stage);
  if (params?.startDate) query.set("startDate", params.startDate);
  if (params?.endDate) query.set("endDate", params.endDate);
  const url = `${API_BASE}/cases${query.toString() ? `?${query}` : ""}`;
  const res = await fetch(url, { headers: headers() });
  return handleResponse<ICase[]>(res);
};

export const fetchCaseById = async (id: string): Promise<ICase> => {
  const res = await fetch(`${API_BASE}/cases/${id}`, { headers: headers() });
  return handleResponse<ICase>(res);
};

export const createCase = async (data: CaseFormData): Promise<ICase> => {
  const res = await fetch(`${API_BASE}/cases`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(data),
  });
  return handleResponse<ICase>(res);
};

export const updateCase = async (id: string, data: CaseFormData): Promise<ICase> => {
  const res = await fetch(`${API_BASE}/cases/${id}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify(data),
  });
  return handleResponse<ICase>(res);
};

export const deleteCase = async (id: string): Promise<void> => {
  const res = await fetch(`${API_BASE}/cases/${id}`, {
    method: "DELETE",
    headers: headers(),
  });
  await handleResponse(res);
};

// ── Tasks ───────────────────────────────────────────────
export const fetchTasks = async (caseId: string): Promise<ITask[]> => {
  const res = await fetch(`${API_BASE}/cases/${caseId}/tasks`, { headers: headers() });
  return handleResponse<ITask[]>(res);
};

export const createTask = async (caseId: string, data: TaskFormData): Promise<ITask> => {
  const res = await fetch(`${API_BASE}/cases/${caseId}/tasks`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(data),
  });
  return handleResponse<ITask>(res);
};

export const updateTask = async (id: string, data: TaskFormData): Promise<ITask> => {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify(data),
  });
  return handleResponse<ITask>(res);
};

export const deleteTask = async (id: string): Promise<void> => {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "DELETE",
    headers: headers(),
  });
  await handleResponse(res);
};

export const toggleTaskStatus = async (id: string, status: "Pending" | "Completed"): Promise<ITask> => {
  const res = await fetch(`${API_BASE}/tasks/${id}/status`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify({ status }),
  });
  return handleResponse<ITask>(res);
};

// ── Dashboard ───────────────────────────────────────────
export const fetchDashboardSummary = async (): Promise<IDashboardSummary> => {
  const res = await fetch(`${API_BASE}/dashboard/summary`, { headers: headers() });
  return handleResponse<IDashboardSummary>(res);
};
