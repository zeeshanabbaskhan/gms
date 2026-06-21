const API_BASE = 'http://localhost:5000/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const api = {
  auth: {
    login: (username: string, password: string) =>
      request<import('../types').LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
  },

  dashboard: {
    getStats: () => request<import('../types').DashboardStats>('/dashboard/stats'),
  },

  categories: {
    getAll: () => request<import('../types').Category[]>('/categories'),
    create: (data: { name: string; description?: string }) =>
      request<import('../types').Category>('/categories', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: { name: string; description?: string }) =>
      request<import('../types').Category>(`/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/categories/${id}`, { method: 'DELETE' }),
  },

  products: {
    getAll: (params?: { search?: string; categoryId?: number; lowStock?: boolean }) => {
      const query = new URLSearchParams();
      if (params?.search) query.set('search', params.search);
      if (params?.categoryId) query.set('categoryId', String(params.categoryId));
      if (params?.lowStock) query.set('lowStock', 'true');
      const qs = query.toString();
      return request<import('../types').Product[]>(`/products${qs ? `?${qs}` : ''}`);
    },
    create: (data: Omit<import('../types').Product, 'id' | 'categoryName' | 'isActive'> & { isActive?: boolean }) =>
      request<import('../types').Product>('/products', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<import('../types').Product>) =>
      request<import('../types').Product>(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    updateStock: (id: number, quantity: number) =>
      request<import('../types').Product>(`/products/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      }),
    delete: (id: number) =>
      request<void>(`/products/${id}`, { method: 'DELETE' }),
  },

  customers: {
    getAll: (search?: string) => {
      const qs = search ? `?search=${encodeURIComponent(search)}` : '';
      return request<import('../types').Customer[]>(`/customers${qs}`);
    },
    create: (data: Omit<import('../types').Customer, 'id' | 'orderCount'>) =>
      request<import('../types').Customer>('/customers', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Omit<import('../types').Customer, 'id' | 'orderCount'>) =>
      request<import('../types').Customer>(`/customers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<void>(`/customers/${id}`, { method: 'DELETE' }),
  },

  orders: {
    getAll: (params?: { status?: string; search?: string }) => {
      const query = new URLSearchParams();
      if (params?.status) query.set('status', params.status);
      if (params?.search) query.set('search', params.search);
      const qs = query.toString();
      return request<import('../types').Order[]>(`/orders${qs ? `?${qs}` : ''}`);
    },
    create: (data: {
      customerId: number;
      shippingAddress?: string;
      notes?: string;
      items: { productId: number; quantity: number }[];
    }) =>
      request<import('../types').Order>('/orders', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateStatus: (id: number, status: string) =>
      request<import('../types').Order>(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    delete: (id: number) =>
      request<void>(`/orders/${id}`, { method: 'DELETE' }),
  },
};
