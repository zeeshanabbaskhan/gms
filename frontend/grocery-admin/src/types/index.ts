export interface LoginResponse {
  token: string;
  username: string;
  fullName: string;
  role: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  productCount: number;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  sku: string;
  price: number;
  stockQuantity: number;
  reorderLevel: number;
  unit: string;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
}

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  orderCount: number;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerId: number;
  customerName: string;
  status: string;
  totalAmount: number;
  shippingAddress?: string;
  notes?: string;
  createdAt: string;
  items: OrderItem[];
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  pendingOrders: number;
  totalOrders: number;
  todayRevenue: number;
  monthlyRevenue: number;
  recentOrders: RecentOrder[];
  lowStockItems: LowStockProduct[];
}

export interface RecentOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface LowStockProduct {
  id: number;
  name: string;
  sku: string;
  stockQuantity: number;
  reorderLevel: number;
  categoryName: string;
}

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
] as const;
