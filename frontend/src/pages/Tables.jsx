import React, { useEffect, useState } from "react";
import {
  fetchTables,
  createTable,
  updateTable,
  deleteTable,
} from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import { useToast } from "../components/Toast";

const STATUS_OPTIONS = ["available", "occupied", "reserved"];

const statusStrip = {
  available: "#4a9e6a",
  occupied: "#d4a853",
  reserved: "#8b5cf6",
};

const emptyForm = { number: "", capacity: "", status: "available" };

export default function Tables() {
  const { showToast } = useToast();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTable, setEditTable] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchTables();
      setTables(data);
    } catch {
      showToast("Failed to load tables.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditTable(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (table) => {
    setEditTable(table);
    setForm({
      number: table.number,
      capacity: table.capacity,
      status: table.status,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditTable(null);
    setForm(emptyForm);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        number: parseInt(form.number),
        capacity: parseInt(form.capacity),
        status: form.status,
      };
      if (editTable) {
        await updateTable(editTable.id, payload);
        showToast("Table updated!", "success");
      } else {
        await createTable(payload);
        showToast("Table created!", "success");
      }
      closeModal();
      await load();
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to save table.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (table) => {
    if (!window.confirm(`Delete Table ${table.number}? This cannot be undone.`)) return;
    try {
      await deleteTable(table.id);
      showToast("Table deleted.", "success");
      await load();
    } catch (e) {
      showToast(
        e?.response?.data?.error || "Cannot delete table — it may have active orders.",
        "error"
      );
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
            Table Management
          </h1>
          <p className="text-muted text-sm mt-1">{tables.length} tables total</p>
        </div>
        <button
          onClick={openAdd}
          className="bg-gold text-primary font-semibold px-5 py-2.5 rounded-xl hover:bg-gold/90 transition-all duration-200 text-sm"
        >
          ＋ Add Table
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingSpinner size="lg" />
      ) : tables.length === 0 ? (
        <div className="text-center py-16 text-muted">
          <p className="text-5xl mb-3">🪑</p>
          <p>No tables configured yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {tables.map((table) => (
            <div
              key={table.id}
              className="bg-card border border-border rounded-2xl overflow-hidden hover:border-gold/30 transition-all duration-200 flex flex-col"
              style={{ borderColor: statusStrip[table.status] + "33" }}
            >
              {/* Colored strip */}
              <div
                className="h-1.5 w-full"
                style={{ background: statusStrip[table.status] || "#2a271f" }}
              />

              <div className="p-5 flex flex-col gap-3 flex-1">
                {/* Table number */}
                <h2
                  className="text-4xl font-bold text-cream"
                  style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
                >
                  Table {table.number}
                </h2>

                {/* Capacity */}
                <p className="text-muted text-sm">👥 {table.capacity} seats</p>

                {/* Status badge */}
                <Badge status={table.status} />

                {/* Actions */}
                <div className="flex gap-2 mt-auto pt-3 border-t border-border/60">
                  <button
                    onClick={() => openEdit(table)}
                    className="flex-1 py-1.5 text-xs font-semibold text-info bg-info/10 hover:bg-info/20 rounded-lg transition-all duration-200"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(table)}
                    className="px-3 py-1.5 text-xs font-semibold text-danger bg-danger/10 hover:bg-danger/20 rounded-lg transition-all duration-200"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editTable ? `Edit Table ${editTable.number}` : "Add Table"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
              Table Number <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              required
              min="1"
              value={form.number}
              onChange={(e) => setForm({ ...form, number: e.target.value })}
              className="w-full bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors placeholder:text-muted"
              placeholder="e.g. 5"
            />
          </div>

          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
              Capacity (seats) <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              required
              min="1"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="w-full bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors placeholder:text-muted"
              placeholder="e.g. 4"
            />
          </div>

          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 py-2.5 rounded-xl border border-border text-muted hover:text-cream hover:border-gold/30 text-sm font-semibold transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-gold text-primary font-semibold text-sm hover:bg-gold/90 transition-all duration-200 disabled:opacity-60"
            >
              {saving ? "Saving…" : editTable ? "Update Table" : "Add Table"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
