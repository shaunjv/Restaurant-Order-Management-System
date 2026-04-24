import React from 'react';

export default function CartPanel({ cartItems, onUpdateQty, onRemove, onCheckout }) {
  const calculateTotal = () => cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return (
    <div className="w-[380px] h-screen fixed right-0 top-0 bg-surface border-l border-border flex flex-col z-40">
      <div className="p-6 border-b border-border">
        <h2 className="text-2xl font-bold text-cream" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
          Your Order 🛒
        </h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
        {cartItems.length === 0 ? (
          <div className="m-auto text-center text-muted">
            <p className="text-4xl mb-3">🛒</p>
            <p>Your cart is empty. Add items from the menu!</p>
          </div>
        ) : (
          cartItems.map(item => (
            <div key={item.menu_item_id} className="flex flex-col bg-card border border-border p-3 rounded-xl gap-2">
              <div className="flex justify-between items-start">
                <span className="font-bold text-cream leading-tight">{item.name}</span>
                <button onClick={() => onRemove(item.menu_item_id)} className="text-muted hover:text-danger ml-2">
                  ×
                </button>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="flex items-center gap-2 bg-surface rounded-lg p-1 border border-border">
                  <button onClick={() => onUpdateQty(item.menu_item_id, item.quantity - 1)} className="w-6 h-6 flex items-center justify-center text-sm text-cream hover:bg-white/10 rounded">
                    -
                  </button>
                  <span className="text-sm font-bold w-4 text-center text-cream">{item.quantity}</span>
                  <button onClick={() => onUpdateQty(item.menu_item_id, item.quantity + 1)} className="w-6 h-6 flex items-center justify-center text-sm text-cream hover:bg-white/10 rounded">
                    +
                  </button>
                </div>
                <span className="font-bold text-gold">₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="p-6 border-t border-border bg-card">
        <div className="flex justify-between text-muted mb-2 text-sm">
          <span>Subtotal</span>
          <span>₹{calculateTotal().toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-muted mb-4 text-sm">
          <span>Items count</span>
          <span>{cartItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
        </div>
        <div className="h-[2px] w-full bg-gold/30 mb-4"></div>
        <div className="flex justify-between items-center mb-6">
          <span className="text-cream font-bold text-lg">Total</span>
          <span className="text-gold font-bold text-2xl">₹{calculateTotal().toFixed(2)}</span>
        </div>
        <button 
          onClick={onCheckout}
          disabled={cartItems.length === 0}
          className="w-full py-3.5 rounded-xl bg-gold text-primary font-bold hover:bg-gold/90 transition-all duration-200 disabled:opacity-50 disabled:bg-muted disabled:cursor-not-allowed"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
