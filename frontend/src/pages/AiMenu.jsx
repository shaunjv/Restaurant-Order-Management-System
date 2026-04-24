import React, { useState } from "react";
import { getAISuggestions, createMenuItem, createOrder } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import Badge from "../components/Badge";
import { useToast } from "../components/Toast";
import CartPanel from "../components/kiosk/CartPanel";
import CheckoutModal from "../components/kiosk/CheckoutModal";
import { useNavigate } from "react-router-dom";

export default function AiMenu() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [error, setError] = useState(null);
  
  const [added, setAdded] = useState({});
  const [adding, setAdding] = useState({});

  const [cartItems, setCartItems] = useState([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setSuggestions([]);
    setError(null);
    setAdded({});
    try {
      const res = await getAISuggestions(prompt.trim());
      setSuggestions(res.suggestions || []);
    } catch (e) {
      setError(e?.response?.data?.error || "AI suggestion failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToMenu = async (item, idx) => {
    if (item.id) return item; // Already saved
    
    setAdding((prev) => ({ ...prev, [idx]: true }));
    try {
      const savedItem = await createMenuItem({
        name: item.name,
        category: item.category,
        price: item.suggested_price,
        available: 1,
      });
      showToast(`"${item.name}" added to menu!`, "success");
      setAdded((prev) => ({ ...prev, [idx]: true }));
      setSuggestions(prev => prev.map((s, i) => i === idx ? { ...s, id: savedItem.id } : s));
      return savedItem;
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to add item.", "error");
      throw e;
    } finally {
      setAdding((prev) => ({ ...prev, [idx]: false }));
    }
  };

  const handleAddToCart = async (item, idx) => {
    try {
      let menuItemId = item.id;
      if (!menuItemId) {
        const savedItem = await handleAddToMenu(item, idx);
        menuItemId = savedItem.id;
      }

      setCartItems(prev => {
        const existing = prev.find(i => i.menu_item_id === menuItemId);
        if (existing) {
          return prev.map(i => i.menu_item_id === menuItemId ? { ...i, quantity: i.quantity + 1 } : i);
        }
        return [...prev, { menu_item_id: menuItemId, name: item.name, price: item.suggested_price, quantity: 1 }];
      });
      showToast(`Added ${item.name} to cart!`, "success");
    } catch (e) {
      // Error handled in handleAddToMenu
    }
  };

  const updateQty = (id, newQty) => {
    if (newQty === 0) {
      setCartItems(prev => prev.filter(i => i.menu_item_id !== id));
      return;
    }
    setCartItems(prev => prev.map(i => i.menu_item_id === id ? { ...i, quantity: newQty } : i));
  };

  const handleCheckoutConfirm = async (selectedTable) => {
    try {
      await createOrder({
        table_id: selectedTable.id,
        items: cartItems.map(i => ({ menu_item_id: i.menu_item_id, quantity: i.quantity }))
      });
      showToast(`Order placed! Table ${selectedTable.table_number} is now occupied`, "success");
      setCartItems([]);
      setIsCheckoutOpen(false);
      navigate('/orders');
    } catch (err) {
      showToast("Failed to place order", "error");
    }
  };

  const calculateTotal = () => cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className={`transition-all duration-300 ${cartItems.length > 0 ? "pr-[380px]" : ""}`}>
      <div className="max-w-3xl mx-auto space-y-8 p-6">
        {/* Header */}
        <div>
          <h1
            className="text-3xl font-bold text-cream"
            style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
          >
            ✨ AI Menu Suggestions
          </h1>
          <p className="text-muted text-sm mt-1">
            Powered by Google Gemini — describe what you need and get instant ideas
          </p>
        </div>

        {/* Form card */}
        <div className="bg-card border border-border rounded-2xl p-8">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-sm text-cream font-semibold mb-2">
                Describe what you need
              </label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`e.g. Suggest a vegan main course under ₹500,\nor recommend 3 new desserts for a summer menu`}
                className="w-full bg-surface border border-border text-cream rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-gold/50 transition-colors placeholder:text-muted"
              />
              <p className="text-muted text-xs mt-1 text-right">
                {prompt.length} characters
              </p>
            </div>
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="w-full py-3 rounded-xl bg-gold text-primary font-bold text-sm hover:bg-gold/90 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Generating…" : "✨ Generate Suggestions"}
            </button>
          </form>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center gap-4 py-8">
            <LoadingSpinner size="lg" />
            <p className="text-muted text-sm animate-pulse">AI is thinking…</p>
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="border border-danger bg-danger/10 rounded-2xl p-5 text-danger text-sm">
            <p className="font-bold mb-1">⚠️ Error</p>
            <p>{error}</p>
          </div>
        )}

        {/* Results */}
        {!loading && suggestions.length > 0 && (
          <div className="space-y-4">
            <h2
              className="text-xl font-bold text-cream"
              style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
            >
              Suggested Items ({suggestions.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {suggestions.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-3 hover:border-gold/30 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="text-cream text-xl font-bold leading-tight"
                      style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
                    >
                      {item.name}
                    </h3>
                    <Badge status={item.category?.toLowerCase()} />
                  </div>

                  <span className="text-muted text-xs uppercase tracking-wider">
                    {item.category}
                  </span>

                  <p className="text-gold text-2xl font-bold">
                    ₹{Number(item.suggested_price).toFixed(2)}
                  </p>

                  {item.description && (
                    <p className="text-muted text-sm leading-relaxed">{item.description}</p>
                  )}

                  {item.reasoning && (
                    <p className="text-muted text-xs italic leading-relaxed border-t border-border/60 pt-2">
                      {item.reasoning}
                    </p>
                  )}

                  <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                    <button
                      onClick={() => handleAddToMenu(item, idx)}
                      disabled={added[idx] || adding[idx] || item.id}
                      className={`py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                        added[idx] || item.id
                          ? "bg-success/20 text-success cursor-default"
                          : "bg-surface border border-border text-cream hover:border-gold/50 disabled:opacity-60"
                      }`}
                    >
                      {added[idx] || item.id
                        ? "✓ Saved"
                        : adding[idx]
                        ? "Saving…"
                        : "＋ Save to Menu"}
                    </button>
                    <button
                      onClick={() => handleAddToCart(item, idx)}
                      disabled={adding[idx]}
                      className="py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 bg-gold text-primary hover:bg-gold/90 disabled:opacity-60"
                    >
                      Add to Cart 🛒
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {cartItems.length > 0 && (
        <CartPanel 
          cartItems={cartItems} 
          onUpdateQty={updateQty} 
          onRemove={(id) => updateQty(id, 0)} 
          onCheckout={() => setIsCheckoutOpen(true)} 
        />
      )}

      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        cartItems={cartItems} 
        total={calculateTotal()} 
        onConfirm={handleCheckoutConfirm} 
        onClose={() => setIsCheckoutOpen(false)} 
      />
    </div>
  );
}
