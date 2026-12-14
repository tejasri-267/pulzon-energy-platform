import {
  Product,
  Order,
  InventoryRecord,
  InventoryTransaction,
  Customer,
  Distributor,
  AnalyticsData,
  SystemHealth,
  ProductReview,
  PlatformSettings
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

let authToken: string | null = null;

export function setApiAuthToken(token: string | null) {
  authToken = token;
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra || {}) };
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  return headers;
}

async function parseJsonOrThrow(res: Response) {
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth identity
  async getMe(token?: string): Promise<{ id: string; email: string; name: string; role: 'admin' | 'customer' }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: token ? { Authorization: `Bearer ${token}` } : authHeaders(),
    });
    const data = await parseJsonOrThrow(res);
    return data.user;
  },

  // Products
  async getProducts(params?: { category?: string; flavour?: string; status?: string; search?: string }): Promise<Product[]> {
    const cleanParams: Record<string, string> = {};
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') cleanParams[k] = v;
      });
    }
    const query = new URLSearchParams(cleanParams).toString();
    const res = await fetch(`${API_BASE}/products${query ? `?${query}` : ''}`);
    const data = await parseJsonOrThrow(res);
    return data.products;
  },

  async getProductById(id: string): Promise<Product> {
    const res = await fetch(`${API_BASE}/products/${id}`);
    const data = await parseJsonOrThrow(res);
    return data.product;
  },

  async createProduct(formData: FormData): Promise<Product> {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    });
    const data = await parseJsonOrThrow(res);
    return data.product;
  },

  async updateProduct(id: string, updates: Partial<Product> | FormData): Promise<Product> {
    const isFormData = updates instanceof FormData;
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: isFormData ? authHeaders() : authHeaders({ 'Content-Type': 'application/json' }),
      body: isFormData ? updates : JSON.stringify(updates),
    });
    const data = await parseJsonOrThrow(res);
    return data.product;
  },

  async deleteProduct(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await parseJsonOrThrow(res);
  },

  // Inventory
  async getInventory(): Promise<{ inventory: InventoryRecord[]; transactions: InventoryTransaction[] }> {
    const res = await fetch(`${API_BASE}/inventory`, { headers: authHeaders() });
    const data = await parseJsonOrThrow(res);
    return { inventory: data.inventory, transactions: data.transactions };
  },

  async adjustStock(productId: string, change: number, type: string, notes: string): Promise<{ success: boolean; newStock: number }> {
    const res = await fetch(`${API_BASE}/inventory/adjust`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ product_id: productId, change_quantity: change, transaction_type: type, notes }),
    });
    return parseJsonOrThrow(res);
  },

  // Orders
  async getOrders(params?: { status?: string; email?: string }): Promise<Order[]> {
    const cleanParams: Record<string, string> = {};
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') cleanParams[k] = v;
      });
    }
    const query = new URLSearchParams(cleanParams).toString();
    const res = await fetch(`${API_BASE}/orders${query ? `?${query}` : ''}`, { headers: authHeaders() });
    const data = await parseJsonOrThrow(res);
    return data.orders || [];
  },

  async getOrderById(id: string): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders/${id}`, { headers: authHeaders() });
    const data = await parseJsonOrThrow(res);
    return data.order;
  },

  async createOrder(orderPayload: any): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(orderPayload),
    });
    const data = await parseJsonOrThrow(res);
    return data.order;
  },

  async updateOrderStatus(id: string, status: string, cancelAction?: 'approve' | 'reject'): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status, ...(cancelAction ? { cancel_action: cancelAction } : {}) }),
    });
    const data = await parseJsonOrThrow(res);
    return data.order;
  },

  async requestOrderCancel(id: string, reason: string, email?: string): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders/${id}/cancel-request`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ reason, email }),
    });
    const data = await parseJsonOrThrow(res);
    return data.order;
  },

  // Customers & Distributors
  async getCustomers(): Promise<Customer[]> {
    const res = await fetch(`${API_BASE}/customers`, { headers: authHeaders() });
    const data = await parseJsonOrThrow(res);
    return data.customers || [];
  },

  async getDistributors(): Promise<Distributor[]> {
    const res = await fetch(`${API_BASE}/distributors`, { headers: authHeaders() });
    const data = await parseJsonOrThrow(res);
    return data.distributors || [];
  },

  async createDistributor(payload: Partial<Distributor>): Promise<Distributor> {
    const res = await fetch(`${API_BASE}/distributors`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = await parseJsonOrThrow(res);
    return data.distributor;
  },

  async updateDistributor(id: string, updates: Partial<Distributor>): Promise<Distributor> {
    const res = await fetch(`${API_BASE}/distributors/${id}`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(updates),
    });
    const data = await parseJsonOrThrow(res);
    return data.distributor;
  },

  // Reviews
  async getReviews(productId?: string): Promise<ProductReview[]> {
    const query = productId ? `?product_id=${encodeURIComponent(productId)}` : '';
    const res = await fetch(`${API_BASE}/reviews${query}`);
    const data = await parseJsonOrThrow(res);
    return data.reviews || [];
  },

  async createReview(payload: {
    product_id: string;
    customer_name: string;
    rating: number;
    review_title: string;
    review_text: string;
  }): Promise<ProductReview> {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = await parseJsonOrThrow(res);
    return data.review;
  },

  // Settings
  async getSettings(): Promise<PlatformSettings> {
    const res = await fetch(`${API_BASE}/settings`);
    const data = await parseJsonOrThrow(res);
    return data.settings;
  },

  async updateSettings(updates: Partial<PlatformSettings>): Promise<PlatformSettings> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(updates),
    });
    const data = await parseJsonOrThrow(res);
    return data.settings;
  },

  // Business Intelligence
  async getAnalytics(range?: { from?: string; to?: string }): Promise<AnalyticsData> {
    const cleanParams: Record<string, string> = {};
    if (range?.from) cleanParams.from = range.from;
    if (range?.to) cleanParams.to = range.to;
    const query = new URLSearchParams(cleanParams).toString();
    const res = await fetch(`${API_BASE}/analytics/overview${query ? `?${query}` : ''}`, {
      headers: authHeaders(),
    });
    const data = await parseJsonOrThrow(res);
    return data.analytics;
  },

  async getHealth(): Promise<SystemHealth> {
    const res = await fetch(`${API_BASE}/health`);
    return res.json();
  },

  getExportUrl(range?: { from?: string; to?: string }): string {
    const cleanParams: Record<string, string> = {};
    if (range?.from) cleanParams.from = range.from;
    if (range?.to) cleanParams.to = range.to;
    const query = new URLSearchParams(cleanParams).toString();
    return `${API_BASE}/analytics/export${query ? `?${query}` : ''}`;
  },

  async downloadExport(range?: { from?: string; to?: string }, filename = 'PULZON_BI_Report.csv'): Promise<void> {
    const res = await fetch(this.getExportUrl(range), { headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to export report');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
};
