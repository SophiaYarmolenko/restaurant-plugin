import { Restaurant, WorkingHoursEntry, Category, Dish, Discount, Milestone, ScanResult, OperatorStatus, OperatorRegistration, AnalyticsDashboard, Holiday } from './types';

const API = import.meta.env.VITE_API_URL || '';

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('enjoys_id_token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}/api/v1/admin${path}`, {
    headers: getAuthHeaders(),
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

async function operatorRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}/api/v1/operator${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

async function platformRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}/api/v1/platform-admin${path}`, {
    headers: getAuthHeaders(),
    ...options,
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const platformAdminApi = {
  listRestaurants: () => platformRequest<{ content: Restaurant[] }>('/restaurants'),
  getRestaurant: (id: string) => platformRequest<Restaurant>(`/restaurants/${id}`),
  activate: (id: string) => platformRequest<Restaurant>(`/restaurants/${id}/activate`, { method: 'POST' }),
  deactivate: (id: string) => platformRequest<Restaurant>(`/restaurants/${id}/deactivate`, { method: 'POST' }),
};

export const operatorApi = {
  getStatus: (email: string) =>
    operatorRequest<OperatorStatus>(`/status?email=${encodeURIComponent(email)}`),
  register: (data: OperatorRegistration) =>
    operatorRequest<void>('/register', { method: 'POST', body: JSON.stringify(data) }),
};

export const api = {
  restaurants: {
    get: (id: string) => request<Restaurant>(`/restaurants/${id}`),
    create: (data: Partial<Restaurant> & { latitude: number; longitude: number }) =>
      request<Restaurant>('/restaurants', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      request<Restaurant>(`/restaurants/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    getHours: (id: string) => request<WorkingHoursEntry[]>(`/restaurants/${id}/working-hours`),
    setHours: (id: string, hours: WorkingHoursEntry[]) =>
      request<WorkingHoursEntry[]>(`/restaurants/${id}/working-hours`, {
        method: 'PUT', body: JSON.stringify({ hours }),
      }),
  },
  holidays: {
    list: (rid: string) => request<Holiday[]>(`/restaurants/${rid}/holidays`),
    create: (rid: string, data: Omit<Holiday, 'id'>) =>
      request<Holiday>(`/restaurants/${rid}/holidays`, { method: 'POST', body: JSON.stringify(data) }),
    update: (rid: string, hid: string, data: Omit<Holiday, 'id'>) =>
      request<Holiday>(`/restaurants/${rid}/holidays/${hid}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (rid: string, hid: string) =>
      request<void>(`/restaurants/${rid}/holidays/${hid}`, { method: 'DELETE' }),
  },
  categories: {
    list: (rid: string) => request<Category[]>(`/restaurants/${rid}/categories`),
    create: (rid: string, data: { name: string; sortOrder: number }) =>
      request<Category>(`/restaurants/${rid}/categories`, { method: 'POST', body: JSON.stringify(data) }),
    update: (rid: string, cid: string, data: { name: string; sortOrder: number }) =>
      request<Category>(`/restaurants/${rid}/categories/${cid}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (rid: string, cid: string) =>
      request<void>(`/restaurants/${rid}/categories/${cid}`, { method: 'DELETE' }),
  },
  dishes: {
    list: (rid: string) => request<Dish[]>(`/restaurants/${rid}/dishes`),
    create: (rid: string, data: Record<string, unknown>) =>
      request<Dish>(`/restaurants/${rid}/dishes`, { method: 'POST', body: JSON.stringify(data) }),
    update: (rid: string, did: string, data: Record<string, unknown>) =>
      request<Dish>(`/restaurants/${rid}/dishes/${did}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (rid: string, did: string) =>
      request<void>(`/restaurants/${rid}/dishes/${did}`, { method: 'DELETE' }),
  },
  discounts: {
    list: (rid: string) => request<Discount[]>(`/restaurants/${rid}/discounts`),
    create: (rid: string, data: Record<string, unknown>) =>
      request<Discount>(`/restaurants/${rid}/discounts`, { method: 'POST', body: JSON.stringify(data) }),
    update: (rid: string, did: string, data: Record<string, unknown>) =>
      request<Discount>(`/restaurants/${rid}/discounts/${did}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (rid: string, did: string) =>
      request<void>(`/restaurants/${rid}/discounts/${did}`, { method: 'DELETE' }),
  },
  loyalty: {
    milestones: (rid: string) => request<Milestone[]>(`/restaurants/${rid}/loyalty/milestones`),
    createMilestone: (rid: string, data: Record<string, unknown>) =>
      request<Milestone>(`/restaurants/${rid}/loyalty/milestones`, { method: 'POST', body: JSON.stringify(data) }),
    updateMilestone: (rid: string, mid: string, data: Record<string, unknown>) =>
      request<Milestone>(`/restaurants/${rid}/loyalty/milestones/${mid}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteMilestone: (rid: string, mid: string) =>
      request<void>(`/restaurants/${rid}/loyalty/milestones/${mid}`, { method: 'DELETE' }),
    scan: (rid: string, qrPayload: string) =>
      request<ScanResult>(`/restaurants/${rid}/visits/scan`, { method: 'POST', body: JSON.stringify({ qrPayload }) }),
  },
  analytics: {
    dashboard: (rid: string) =>
      request<AnalyticsDashboard>('/restaurants/' + rid + '/analytics'),
  },
};
