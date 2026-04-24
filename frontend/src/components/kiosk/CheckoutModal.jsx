import React, { useEffect, useState } from 'react';
import Modal from '../Modal';
import { fetchTables } from '../../services/api';

export default function CheckoutModal({ isOpen, cartItems, total, onConfirm, onClose }) {
  const [tables, setTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setSelectedTableId(null);
      fetchTables()
        .then(data => setTables(data.filter(t => t.status === 'available')))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  const handleConfirm = () => {
    if (!selectedTableId) return;
    const selectedTable = tables.find(t => t.id === selectedTableId);
    onConfirm(selectedTable);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Checkout">
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-muted uppercase tracking-wider mb-3">Order Summary</h3>
          <div className="bg-surface border border-border rounded-xl p-4 max-h-[200px] overflow-y-auto space-y-2">
            {cartItems.map(item => (
              <div key={item.menu_item_id} className="flex justify-between text-sm">
                <span className="text-cream">{item.quantity}× {item.name}</span>
                <span className="text-gold font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center mt-3 px-1">
            <span className="text-cream font-bold">Total</span>
            <span className="text-gold font-bold text-xl">₹{total.toFixed(2)}</span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-muted uppercase tracking-wider mb-3">Select a Table</h3>
          {loading ? (
            <div className="text-center py-4 text-muted">Loading tables...</div>
          ) : tables.length === 0 ? (
            <div className="bg-danger/10 border border-danger text-danger rounded-xl p-4 text-center text-sm font-medium">
              ⚠️ No tables available right now
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 max-h-[200px] overflow-y-auto p-1">
              {tables.map(table => (
                <button
                  key={table.id}
                  onClick={() => setSelectedTableId(table.id)}
                  className={`p-3 rounded-xl border text-center transition-all duration-200 ${
                    selectedTableId === table.id 
                      ? 'border-gold bg-gold/10 text-gold shadow-[0_0_0_1px_#c29957]' 
                      : 'border-border bg-surface text-cream hover:border-gold/50'
                  }`}
                >
                  <div className="text-lg font-bold mb-1">T{table.table_number}</div>
                  <div className="text-xs opacity-70">{table.capacity} seats</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleConfirm}
          disabled={!selectedTableId}
          className="w-full py-3.5 rounded-xl bg-gold text-primary font-bold hover:bg-gold/90 transition-all duration-200 disabled:opacity-50 disabled:bg-muted disabled:cursor-not-allowed"
        >
          Place Order
        </button>
      </div>
    </Modal>
  );
}
