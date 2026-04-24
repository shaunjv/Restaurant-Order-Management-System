import React, { useEffect, useState, useMemo } from "react";
import {
  fetchMenu,
  fetchMenuSalesStats,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuItem,
} from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import { useToast } from "../components/Toast";

const CATEGORIES = ["Appetizer", "Main Course", "Dessert", "Beverage", "Side"];

const emptyForm = {
  name: "",
  category: "Appetizer",
  price: "",
  available: true,
};

export default function Menu() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("menu");
  
  // Menu State
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Analytics State
  const [salesStats, setSalesStats] = useState([]);
  const [statsLoading, setStatsLoading] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: 'total_sold', direction: 'desc' });

  const loadMenu = async () => {
    setLoading(true);
    try {
      const data = await fetchMenu();
      setItems(data);
    } catch {
      showToast("Failed to load menu items.", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    setStatsLoading(true);
    try {
      const data = await fetchMenuSalesStats();
      setSalesStats(data.items || []);
    } catch {
      showToast("Failed to load sales stats.", "error");
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "menu") {
      loadMenu();
    } else {
      loadStats();
    }
  }, [activeTab]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchName = item.name.toLowerCase().includes(search.toLowerCase());
      const matchCat =
        categoryFilter === "All" || item.category === categoryFilter;
      return matchName && matchCat;
    });
  }, [items, search, categoryFilter]);

  const openAdd = () => {
    setEditItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name,
      category: item.category,
      price: item.price,
      available: Boolean(item.available),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditItem(null);
    setForm(emptyForm);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        price: parseFloat(form.price),
        available: form.available ? 1 : 0,
      };
      if (editItem) {
        await updateMenuItem(editItem.id, payload);
        showToast("Menu item updated!", "success");
      } else {
        await createMenuItem(payload);
        showToast("Menu item created!", "success");
      }
      closeModal();
      await loadMenu();
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to save item.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleMenuItem(id);
      if (activeTab === 'menu') await loadMenu();
      if (activeTab === 'analytics') await loadStats();
    } catch {
      showToast("Failed to toggle availability.", "error");
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await deleteMenuItem(item.id);
      showToast("Item deleted.", "success");
      await loadMenu();
    } catch {
      showToast("Failed to delete item.", "error");
    }
  };

  // Analytics Helpers
  const handleSort = (key) => {
    let direction = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const sortedStats = useMemo(() => {
    const sortableItems = [...salesStats];
    sortableItems.sort((a, b) => {
      const valA = parseFloat(a[sortConfig.key]);
      const valB = parseFloat(b[sortConfig.key]);
      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sortableItems;
  }, [salesStats, sortConfig]);

  const top3 = sortedStats.slice(0, 3);
  const worstItem = [...salesStats].sort((a, b) => a.total_sold - b.total_sold)[0];
  const bestItem = [...salesStats].sort((a, b) => b.total_sold - a.total_sold)[0];
  const mostRevItem = [...salesStats].sort((a, b) => b.total_revenue - a.total_revenue)[0];

  const handleRemoveWorst = async (item) => {
    if (!item || !item.available) return;
    if (window.confirm(`Are you sure you want to make ${item.name} unavailable?`)) {
      await handleToggle(item.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-border gap-6">
        <button
          onClick={() => setActiveTab("menu")}
          className={`pb-3 font-semibold text-sm transition-colors border-b-2 ${
            activeTab === "menu" ? "border-gold text-gold" : "border-transparent text-muted hover:text-cream"
          }`}
        >
          🍽️ Menu Items
        </button>
        <button
          onClick={() => setActiveTab("analytics")}
          className={`pb-3 font-semibold text-sm transition-colors border-b-2 ${
            activeTab === "analytics" ? "border-gold text-gold" : "border-transparent text-muted hover:text-cream"
          }`}
        >
          📊 Sales Analytics
        </button>
      </div>

      {activeTab === "menu" ? (
        <>
          <div className="flex items-center justify-between flex-wrap gap-4 mt-2">
            <div>
              <h1 className="text-3xl font-bold text-cream" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
                Menu Management
              </h1>
              <p className="text-muted text-sm mt-1">{items.length} items on the menu</p>
            </div>
            <button
              onClick={openAdd}
              className="bg-gold text-primary font-semibold px-5 py-2.5 rounded-xl hover:bg-gold/90 transition-all duration-200 text-sm"
            >
              ＋ Add Item
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search items…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px] placeholder:text-muted focus:outline-none focus:border-gold/50 transition-colors"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <LoadingSpinner size="lg" />
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted">
              <p className="text-5xl mb-3">🍽️</p>
              <p>No menu items found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-3 hover:border-gold/30 transition-all duration-200 relative"
                >
                  <div className="absolute top-4 right-4">
                    <span className="bg-muted/20 text-muted text-xs px-2 py-0.5 rounded-full font-medium">
                      {item.category}
                    </span>
                  </div>

                  <h3
                    className="text-cream text-lg font-bold pr-24"
                    style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
                  >
                    {item.name}
                  </h3>

                  <p className="text-gold text-2xl font-bold">
                    ₹{Number(item.price).toFixed(2)}
                  </p>

                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        item.available ? "bg-success" : "bg-danger"
                      }`}
                    />
                    <span className="text-sm text-muted">
                      {item.available ? "Available" : "Unavailable"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-auto pt-2 border-t border-border/60">
                    <button
                      onClick={() => handleToggle(item.id)}
                      className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition-all duration-200 ${
                        item.available
                          ? "bg-danger/10 text-danger hover:bg-danger/20"
                          : "bg-success/10 text-success hover:bg-success/20"
                      }`}
                    >
                      {item.available ? "Disable" : "Enable"}
                    </button>
                    <button
                      onClick={() => openEdit(item)}
                      className="px-3 py-1.5 text-xs font-semibold text-info bg-info/10 hover:bg-info/20 rounded-lg transition-all duration-200"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="px-3 py-1.5 text-xs font-semibold text-danger bg-danger/10 hover:bg-danger/20 rounded-lg transition-all duration-200"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Modal
            isOpen={modalOpen}
            onClose={closeModal}
            title={editItem ? "Edit Menu Item" : "Add Menu Item"}
          >
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                  Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors placeholder:text-muted"
                  placeholder="e.g. Grilled Salmon"
                />
              </div>

              <div>
                <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                  Category <span className="text-danger">*</span>
                </label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                  Price (₹) <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold/50 transition-colors placeholder:text-muted"
                  placeholder="0.00"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="available"
                  checked={form.available}
                  onChange={(e) => setForm({ ...form, available: e.target.checked })}
                  className="w-4 h-4 accent-gold"
                />
                <label htmlFor="available" className="text-sm text-cream cursor-pointer">
                  Available on menu
                </label>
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
                  {saving ? "Saving…" : editItem ? "Update Item" : "Add Item"}
                </button>
              </div>
            </form>
          </Modal>
        </>
      ) : (
        /* Analytics Tab */
        <div className="space-y-8 mt-2">
          {statsLoading ? (
            <LoadingSpinner size="lg" />
          ) : (
            <>
              {/* Section 1: Top Performers */}
              <div>
                <h2 className="text-xl font-bold text-cream mb-4" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
                  ⭐ Best Sellers
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {top3.map((item, idx) => (
                    <div key={item.id} className="bg-card border border-gold/50 rounded-2xl p-5 flex flex-col relative overflow-hidden">
                      <div className="absolute -right-4 -top-4 text-6xl opacity-10">👑</div>
                      <div className="text-gold font-bold text-sm mb-1">Rank #{idx + 1}</div>
                      <h3 className="text-cream text-lg font-bold mb-1" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>{item.name}</h3>
                      <div className="text-muted text-xs mb-3">{item.category}</div>
                      
                      <div className="mt-auto grid grid-cols-2 gap-4 border-t border-border pt-3">
                        <div>
                          <div className="text-xs text-muted uppercase">Sold</div>
                          <div className="text-lg font-bold text-cream">{item.total_sold}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted uppercase">Revenue</div>
                          <div className="text-lg font-bold text-gold">₹{Number(item.total_revenue).toFixed(0)}</div>
                        </div>
                      </div>
                      <div className="absolute top-4 right-4">
                        <span className="bg-gold/20 text-gold text-xs px-2 py-1 rounded font-bold">BEST SELLER</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2: All Items Table */}
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-surface text-muted">
                      <tr>
                        <th className="px-4 py-3 font-semibold w-16">Rank</th>
                        <th className="px-4 py-3 font-semibold">Item</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold">Price</th>
                        <th className="px-4 py-3 font-semibold cursor-pointer hover:text-cream" onClick={() => handleSort('total_sold')}>
                          Total Sold {sortConfig.key === 'total_sold' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                        </th>
                        <th className="px-4 py-3 font-semibold cursor-pointer hover:text-cream" onClick={() => handleSort('total_revenue')}>
                          Revenue {sortConfig.key === 'total_revenue' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                        </th>
                        <th className="px-4 py-3 font-semibold text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {sortedStats.map((item, idx) => {
                        let rowClass = "hover:bg-white/5 transition-colors ";
                        if (idx < 3) rowClass += "bg-gold/5";
                        else if (idx >= sortedStats.length - 3) rowClass += "bg-danger/5";
                        
                        return (
                          <tr key={item.id} className={rowClass}>
                            <td className="px-4 py-3 text-muted">#{idx + 1}</td>
                            <td className="px-4 py-3 font-bold text-cream">{item.name}</td>
                            <td className="px-4 py-3 text-muted text-xs">{item.category}</td>
                            <td className="px-4 py-3">₹{Number(item.price).toFixed(2)}</td>
                            <td className="px-4 py-3 font-medium">{item.total_sold}</td>
                            <td className="px-4 py-3 font-bold text-gold">₹{Number(item.total_revenue).toFixed(2)}</td>
                            <td className="px-4 py-3 text-center">
                              {item.available ? (
                                <span className="bg-success/20 text-success text-xs px-2 py-0.5 rounded-full font-medium">Available</span>
                              ) : (
                                <span className="bg-danger/20 text-danger text-xs px-2 py-0.5 rounded-full font-medium">Unavailable</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 3: Insights Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-surface border border-border rounded-xl p-5 flex items-center gap-4">
                  <div className="text-4xl">🏆</div>
                  <div>
                    <div className="text-xs text-muted uppercase">Best Seller</div>
                    <div className="text-cream font-bold text-lg">{bestItem?.name || "N/A"}</div>
                    <div className="text-gold text-sm font-medium">{bestItem?.total_sold || 0} sold</div>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-xl p-5 flex items-center gap-4">
                  <div className="text-4xl">💰</div>
                  <div>
                    <div className="text-xs text-muted uppercase">Most Revenue</div>
                    <div className="text-cream font-bold text-lg">{mostRevItem?.name || "N/A"}</div>
                    <div className="text-gold text-sm font-medium">₹{Number(mostRevItem?.total_revenue || 0).toFixed(2)}</div>
                  </div>
                </div>

                <div className="bg-surface border border-danger/30 rounded-xl p-5 flex items-center gap-4 relative">
                  <div className="text-4xl">💀</div>
                  <div>
                    <div className="text-xs text-muted uppercase">Worst Seller</div>
                    <div className="text-cream font-bold text-lg">{worstItem?.name || "N/A"}</div>
                    <div className="text-danger text-sm font-medium">{worstItem?.total_sold || 0} sold</div>
                    {worstItem?.available && (
                      <button 
                        onClick={() => handleRemoveWorst(worstItem)}
                        className="mt-2 text-xs bg-danger/20 text-danger px-3 py-1 rounded hover:bg-danger/30 font-bold transition-colors"
                      >
                        Consider Removing
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
