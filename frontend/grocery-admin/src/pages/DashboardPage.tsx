import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import type { DashboardStats } from '../types';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.dashboard.getStats()
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return null;

  const statCards = [
    { label: 'Total Products', value: stats.totalProducts, icon: '🛒', color: 'green' },
    { label: 'Active Products', value: stats.activeProducts, icon: '✅', color: 'blue' },
    { label: 'Low Stock Items', value: stats.lowStockProducts, icon: '⚠️', color: 'orange' },
    { label: 'Total Customers', value: stats.totalCustomers, icon: '👥', color: 'purple' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: '⏳', color: 'yellow' },
    { label: 'Total Orders', value: stats.totalOrders, icon: '📦', color: 'teal' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your grocery store</p>
      </div>

      <div className="stats-grid">
        {statCards.map((card) => (
          <div key={card.label} className={`stat-card stat-${card.color}`}>
            <div className="stat-icon">{card.icon}</div>
            <div className="stat-info">
              <span className="stat-value">{card.value}</span>
              <span className="stat-label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="revenue-row">
        <div className="revenue-card">
          <span className="revenue-label">Today's Revenue</span>
          <span className="revenue-value">${stats.todayRevenue.toFixed(2)}</span>
        </div>
        <div className="revenue-card">
          <span className="revenue-label">Monthly Revenue</span>
          <span className="revenue-value">${stats.monthlyRevenue.toFixed(2)}</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2>Recent Orders</h2>
            <Link to="/orders" className="link">View all</Link>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.customerName}</td>
                  <td>${order.totalAmount.toFixed(2)}</td>
                  <td><StatusBadge status={order.status} /></td>
                </tr>
              ))}
              {stats.recentOrders.length === 0 && (
                <tr><td colSpan={4} className="empty">No recent orders</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Low Stock Alert</h2>
            <Link to="/inventory" className="link">Manage inventory</Link>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Reorder At</th>
              </tr>
            </thead>
            <tbody>
              {stats.lowStockItems.map((item) => (
                <tr key={item.id} className="row-warning">
                  <td>{item.name}</td>
                  <td>{item.sku}</td>
                  <td className="text-danger">{item.stockQuantity}</td>
                  <td>{item.reorderLevel}</td>
                </tr>
              ))}
              {stats.lowStockItems.length === 0 && (
                <tr><td colSpan={4} className="empty">All stock levels are healthy</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
