import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMenu, createOrder } from '../services/api';
import MenuKioskCard from '../components/kiosk/MenuKioskCard';
import CartPanel from '../components/kiosk/CartPanel';
import CheckoutModal from '../components/kiosk/CheckoutModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../components/Toast';

const CATEGORIES = ["All", "Appetizer", "Main Course", "Dessert", "Beverage", "Side"];

export default function Kiosk() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  
  const [cartItems, setCartItems] = useState([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMenu()
      .then(data => setMenu(data.filter(item => item.available)))
      .catch(err => showToast("Failed to load menu", "error"))
      .finally(() => setLoading(false));
  }, []);

  const filteredMenu = menu.filter(item => {
    const matchCat = activeCategory === "All" || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (item) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.menu_item_id === item.id);
      if (existing) {
        return prev.map(i => i.menu_item_id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menu_item_id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const updateQty = (menu_item_id, newQty) => {
    if (newQty === 0) {
      removeFromCart(menu_item_id);
      return;
    }
    setCartItems(prev => prev.map(i => i.menu_item_id === menu_item_id ? { ...i, quantity: newQty } : i));
  };

  const removeFromCart = (menu_item_id) => {
    setCartItems(prev => prev.filter(i => i.menu_item_id !== menu_item_id));
  };

  const clearCart = () => setCartItems([]);

  const calculateTotal = () => cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckoutConfirm = async (selectedTable) => {
    try {
      await createOrder({
        table_id: selectedTable.id,
        items: cartItems.map(i => ({ menu_item_id: i.menu_item_id, quantity: i.quantity }))
      });
      showToast(`Order placed! Table ${selectedTable.table_number} is now occupied`, "success");
      clearCart();
      setIsCheckoutOpen(false);
      navigate('/orders');
    } catch (err) {
      showToast("Failed to place order", "error");
    }
  };

  return (
    <div className="flex pr-[380px] min-h-screen">
      <div className="flex-1 p-8">
        <h1 className="text-4xl font-bold text-cream mb-8" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
          Place New Order
        </h1>
        
        <div className="flex gap-6 border-b border-border mb-8 overflow-x-auto pb-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap pb-2 font-medium transition-colors border-b-2 ${
                activeCategory === cat 
                  ? "border-gold text-gold" 
                  : "border-transparent text-muted hover:text-cream"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-surface border border-border text-cream rounded-xl px-4 py-3 mb-8 focus:outline-none focus:border-gold/50"
        />

        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMenu.map(item => (
              <MenuKioskCard 
                key={item.id} 
                item={item} 
                cartItem={cartItems.find(i => i.menu_item_id === item.id)}
                onAdd={addToCart}
                onUpdateQty={updateQty}
              />
            ))}
            {filteredMenu.length === 0 && (
              <div className="col-span-full text-center py-12 text-muted">
                No items found.
              </div>
            )}
          </div>
        )}
      </div>

      <CartPanel 
        cartItems={cartItems} 
        onUpdateQty={updateQty} 
        onRemove={removeFromCart} 
        onCheckout={() => setIsCheckoutOpen(true)} 
      />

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
