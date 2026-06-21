import { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { Product } from '../types';
import Modal from '../components/Modal';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);
  const [stockModal, setStockModal] = useState<Product | null>(null);
  const [newQuantity, setNewQuantity] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProducts = () => {
    setLoading(true);
    api.products.getAll({ lowStock: showLowStock || undefined })
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProducts(); }, [showLowStock]);

  const openStockUpdate = (product: Product) => {
    setStockModal(product);
    setNewQuantity(product.stockQuantity.toString());
  };

  const handleStockUpdate = async () => {
    if (!stockModal) return;
    setSaving(true);
    try {
      await api.products.updateStock(stockModal.id, parseInt(newQuantity));
      setStockModal(null);
      loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const lowStockCount = products.filter((p) => p.stockQuantity <= p.reorderLevel).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p>Monitor and update stock levels</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="inventory-summary">
        <div className="summary-card">
          <span className="summary-value">{products.length}</span>
          <span className="summary-label">Total Items</span>
        </div>
        <div className="summary-card summary-warning">
          <span className="summary-value">{lowStockCount}</span>
          <span className="summary-label">Low Stock</span>
        </div>
      </div>

      <div className="filters">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={showLowStock}
            onChange={(e) => setShowLowStock(e.target.checked)}
          />
          Show low stock only
        </label>
      </div>

      {loading ? (
        <div className="loading">Loading inventory...</div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Reorder Level</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const isLow = p.stockQuantity <= p.reorderLevel;
                return (
                  <tr key={p.id} className={isLow ? 'row-warning' : ''}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.sku}</td>
                    <td>{p.categoryName}</td>
                    <td className={isLow ? 'text-danger' : ''}>
                      <strong>{p.stockQuantity}</strong> {p.unit}
                    </td>
                    <td>{p.reorderLevel}</td>
                    <td>
                      {isLow ? (
                        <span className="badge badge-warning">Low Stock</span>
                      ) : (
                        <span className="badge badge-success">In Stock</span>
                      )}
                    </td>
                    <td>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => openStockUpdate(p)}>
                        Update Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr><td colSpan={7} className="empty">No products found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal title="Update Stock" isOpen={!!stockModal} onClose={() => setStockModal(null)}>
        {stockModal && (
          <div>
            <p><strong>{stockModal.name}</strong> ({stockModal.sku})</p>
            <p>Current stock: {stockModal.stockQuantity} {stockModal.unit}</p>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>New Quantity</label>
              <input
                type="number"
                min="0"
                value={newQuantity}
                onChange={(e) => setNewQuantity(e.target.value)}
                autoFocus
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setStockModal(null)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={handleStockUpdate} disabled={saving}>
                {saving ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
