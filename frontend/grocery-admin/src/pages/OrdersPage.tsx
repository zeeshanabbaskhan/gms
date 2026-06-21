import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../services/api';
import type { Order, Customer, Product } from '../types';
import { ORDER_STATUSES } from '../types';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [customerId, setCustomerId] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [orderItems, setOrderItems] = useState<{ productId: string; quantity: string }[]>([
    { productId: '', quantity: '1' },
  ]);
  const [saving, setSaving] = useState(false);

  const loadOrders = () => {
    setLoading(true);
    api.orders.getAll({ status: statusFilter || undefined, search: search || undefined })
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.customers.getAll().then(setCustomers);
    api.products.getAll().then(setProducts);
  }, []);

  useEffect(() => { loadOrders(); }, [statusFilter, search]);

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await api.orders.updateStatus(orderId, status);
      loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this order?')) return;
    try {
      await api.orders.delete(id);
      loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const addItem = () => {
    setOrderItems([...orderItems, { productId: '', quantity: '1' }]);
  };

  const removeItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.orders.create({
        customerId: parseInt(customerId),
        shippingAddress: shippingAddress || undefined,
        notes: notes || undefined,
        items: orderItems
          .filter((i) => i.productId)
          .map((i) => ({ productId: parseInt(i.productId), quantity: parseInt(i.quantity) })),
      });
      setCreateOpen(false);
      setCustomerId('');
      setShippingAddress('');
      setNotes('');
      setOrderItems([{ productId: '', quantity: '1' }]);
      loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p>Track and manage customer orders</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>+ New Order</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filters">
        <input
          type="search"
          placeholder="Search orders..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading orders...</div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.orderNumber}</strong></td>
                  <td>{o.customerName}</td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>${o.totalAmount.toFixed(2)}</td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="status-select"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDetailOrder(o)}>View</button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={6} className="empty">No orders found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal title="Order Details" isOpen={!!detailOrder} onClose={() => setDetailOrder(null)} size="lg">
        {detailOrder && (
          <div>
            <div className="detail-grid">
              <div><strong>Order #:</strong> {detailOrder.orderNumber}</div>
              <div><strong>Customer:</strong> {detailOrder.customerName}</div>
              <div><strong>Status:</strong> <StatusBadge status={detailOrder.status} /></div>
              <div><strong>Total:</strong> ${detailOrder.totalAmount.toFixed(2)}</div>
              <div><strong>Shipping:</strong> {detailOrder.shippingAddress || '—'}</div>
              <div><strong>Date:</strong> {new Date(detailOrder.createdAt).toLocaleString()}</div>
            </div>
            {detailOrder.notes && <p className="order-notes"><strong>Notes:</strong> {detailOrder.notes}</p>}
            <table className="table" style={{ marginTop: '1rem' }}>
              <thead>
                <tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {detailOrder.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.productName}</td>
                    <td>{item.quantity}</td>
                    <td>${item.unitPrice.toFixed(2)}</td>
                    <td>${item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      <Modal title="Create Order" isOpen={createOpen} onClose={() => setCreateOpen(false)} size="lg">
        <form onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="form-group">
              <label>Customer</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Shipping Address</label>
              <input value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>

          <h3 className="section-title">Order Items</h3>
          {orderItems.map((item, index) => (
            <div key={index} className="order-item-row">
              <select
                value={item.productId}
                onChange={(e) => {
                  const updated = [...orderItems];
                  updated[index].productId = e.target.value;
                  setOrderItems(updated);
                }}
                required
              >
                <option value="">Select product</option>
                {products.filter((p) => p.isActive).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.price.toFixed(2)}) — Stock: {p.stockQuantity}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => {
                  const updated = [...orderItems];
                  updated[index].quantity = e.target.value;
                  setOrderItems(updated);
                }}
                required
                style={{ width: '80px' }}
              />
              {orderItems.length > 1 && (
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(index)}>Remove</button>
              )}
            </div>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={addItem} style={{ marginBottom: '1rem' }}>
            + Add Item
          </button>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Order'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
