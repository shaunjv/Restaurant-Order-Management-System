import React, { useEffect, useState, useMemo } from "react";
import {
  fetchOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  fetchTables,
  fetchMenu,
} from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import { useToast } from "../components/Toast";

const STATUS_TABS = ["All", "pending", "preparing", "served", "paid", "cancelled"];
const ORDER_STATUSES = ["pending", "preparing", "served", "paid", "cancelled"];

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const emptyRow = { menu_item_id: "", quantity: 1 };

export default function Orders() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedTable, setSelectedTable] = useState("");
  const [rows, setRows] = useState([{ ...emptyRow }]);
  const [placing, setPlacing] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch {
      showToast("Failed to load orders.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    fetchTables()
      .then(setTables)
      .catch(() => showToast("Failed to load tables.", "error"));
    fetchMenu()
      .then((m) => setMenuItems(m.filter((i) => i.available)))
      .catch(() => showToast("Failed to load menu.", "error"));
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === "All") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const openNewOrder = () => {
    setStep(1);
    setSelectedTable("");
    setRows([{ ...emptyRow }]);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setStep(1);
    setSelectedTable("");
    setRows([{ ...emptyRow }]);
  };

  const addRow = () => setRows((prev) => [...prev, { ...emptyRow }]);

  const removeRow = (i) =>
    setRows((prev) => prev.filter((_, idx) => idx !== i));

  const updateRow = (i, field, value) => {
    setRows((prev) =>
      prev.map((r, idx) => (idx === i ? { ...r, [field]: value } : r))
    );
  };

  const getItemPrice = (id) => {
    const item = menuItems.find((m) => String(m.id) === String(id));
    return item ? Number(item.price) : 0;
  };

  const orderTotal = rows.reduce((sum, r) => {
    return sum + getItemPrice(r.menu_item_id) * (parseInt(r.quantity) || 0);
  }, 0);

  const handlePlaceOrder = async () => {
    if (!selectedTable) {
      showToast("Please select a table.", "error");
      return;
    }
    const validRows = rows.filter((r) => r.menu_item_id && r.quantity >= 1);
    if (validRows.length === 0) {
      showToast("Add at least one item.", "error");
      return;
    }
    setPlacing(true);
    try {
      await createOrder({
        table_id: parseInt(selectedTable),
        items: validRows.map((r) => ({
          menu_item_id: parseInt(r.menu_item_id),
          quantity: parseInt(r.quantity),
        })),
      });
      showToast("Order placed successfully!", "success");
      closeModal();
      await loadOrders();
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to place order.", "error");
    } finally {
      setPlacing(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      showToast("Order status updated.", "success");
      await loadOrders();
    } catch {
      showToast("Failed to update status.", "error");
    }
  };

  const handleDelete = async (order) => {
    if (!window.confirm(`Delete order #ORD-${order.id}?`)) return;
    try {
      await deleteOrder(order.id);
      showToast("Order deleted.", "success");
      await loadOrders();
    } catch {
      showToast("Failed to delete order.", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1
            className="text-3xl font-bold text-cream"
            style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
          >
            Order Management
          </h1>
          <p className="text-muted text-sm mt-1">{orders.length} total orders</p>
        </div>
        <button
          onClick={openNewOrder}
          className="bg-gold text-primary font-semibold px-5 py-2.5 rounded-xl hover:bg-gold/90 transition-all duration-200 text-sm"
        >
          ＋ New Order
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 flex-wrap border-b border-border pb-0">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-all duration-200 border-b-2 ${
              statusFilter === tab
                ? "border-gold text-gold"
                : "border-transparent text-muted hover:text-cream"
            }`}
          >
            {tab === "All" ? "All" : tab}
          </button>
        ))}
      </div>

      {/* Orders list */}
      {loading ? (
        <LoadingSpinner size="lg" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted">
          <p className="text-5xl mb-3">📋</p>
          <p>No orders found.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((order) => {
            const shownItems = order.items?.slice(0, 2) || [];
            const extraCount = (order.items?.length || 0) - 2;
            return (
              <div
                key={order.id}
                className="bg-card border border-border rounded-2xl p-5 flex flex-wrap items-center gap-4 hover:border-gold/20 transition-all duration-200"
              >
                {/* Left: Order ID + Table */}
                <div className="min-w-[110px]">
                  <p className="text-gold font-bold font-mono text-lg">
                    #ORD-{order.id}
                  </p>
                  <p className="text-muted text-xs mt-0.5">
                    Table {order.table_number}
                  </p>
                </div>

                {/* Middle: Items summary */}
                <div className="flex-1 min-w-[180px]">
                  <p className="text-cream text-sm">
                    {shownItems.map((it) => `${it.menu_item_name} ×${it.quantity}`).join(", ")}
                    {extraCount > 0 && (
                      <span className="text-muted"> +{extraCount} more</span>
                    )}
                  </p>
                  <p className="text-muted text-xs mt-0.5">{timeAgo(order.created_at)}</p>
                </div>

                {/* Right: Total + status + actions */}
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="text-gold text-xl font-bold min-w-[90px] text-right">
                    ₹{Number(order.total_amount || 0).toFixed(2)}
                  </p>
                  <Badge status={order.status} />

                  {/* Status dropdown */}
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="bg-surface border border-border text-cream rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-gold/50 transition-colors"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s} className="capitalize">
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(order)}
                    className="px-3 py-1.5 text-xs font-semibold text-danger bg-danger/10 hover:bg-danger/20 rounded-lg transition-all duration-200"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Order Modal */}
      <Modal isOpen={modalOpen} onClose={closeModal} title="New Order">
        {step === 1 ? (
          <div className="space-y-5">
            <p className="text-muted text-sm">Step 1 of 2 — Select a table</p>
            <div>
              <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                Table <span className="text-danger">*</span>
              </label>
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="w-full bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors"
              >
                <option value="">Select table…</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    Table {t.number} — {t.status} ({t.capacity} seats)
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 py-2.5 rounded-xl border border-border text-muted hover:text-cream text-sm font-semibold transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!selectedTable) {
                    showToast("Please select a table.", "error");
                    return;
                  }
                  setStep(2);
                }}
                className="flex-1 py-2.5 rounded-xl bg-gold text-primary font-semibold text-sm hover:bg-gold/90 transition-all duration-200"
              >
                Next →
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-muted text-sm">
              Step 2 of 2 — Adding items for{" "}
              <span className="text-gold font-semibold">
                Table {tables.find((t) => String(t.id) === String(selectedTable))?.number}
              </span>
            </p>

            {/* Item rows */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {rows.map((row, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <select
                    value={row.menu_item_id}
                    onChange={(e) => updateRow(i, "menu_item_id", e.target.value)}
                    className="flex-1 bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors min-w-0"
                  >
                    <option value="">Select item…</option>
                    {menuItems.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — ₹{Number(m.price).toFixed(2)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={row.quantity}
                    onChange={(e) => updateRow(i, "quantity", e.target.value)}
                    className="w-16 bg-surface border border-border text-cream rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors text-center"
                  />
                  <span className="text-gold text-sm font-semibold min-w-[70px] text-right">
                    ₹{(getItemPrice(row.menu_item_id) * (parseInt(row.quantity) || 0)).toFixed(2)}
                  </span>
                  {rows.length > 1 && (
                    <button
                      onClick={() => removeRow(i)}
                      className="text-danger hover:text-danger/70 text-lg leading-none flex-shrink-0"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addRow}
              className="text-gold text-sm hover:underline"
            >
              ＋ Add Another Item
            </button>

            {/* Running total */}
            <div className="flex justify-between items-center border-t border-border pt-3">
              <span className="text-muted text-sm uppercase tracking-wider">Total</span>
              <span className="text-gold text-2xl font-bold">
                ₹{orderTotal.toFixed(2)}
              </span>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-2.5 rounded-xl border border-border text-muted hover:text-cream text-sm font-semibold transition-all duration-200"
              >
                ← Back
              </button>
              <button
                onClick={handlePlaceOrder}
                disabled={placing}
                className="flex-1 py-2.5 rounded-xl bg-gold text-primary font-semibold text-sm hover:bg-gold/90 transition-all duration-200 disabled:opacity-60"
              >
                {placing ? "Placing…" : "Place Order"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
