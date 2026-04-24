import React from 'react';

const categoryEmojis = {
  'Appetizer': '🥗',
  'Main Course': '🍽️',
  'Dessert': '🍮',
  'Beverage': '🥤',
  'Side': '🍞'
};

export default function MenuKioskCard({ item, cartItem, onAdd, onUpdateQty }) {
  const emoji = categoryEmojis[item.category] || '🍽️';

  return (
    <div className="bg-card border border-border rounded-2xl p-5 flex flex-col hover:-translate-y-1 transition-all duration-300">
      <div className="text-4xl mb-3 text-center">{emoji}</div>
      <div className="flex justify-center mb-2">
        <span className="bg-muted/20 text-muted text-xs px-2 py-0.5 rounded-full font-medium">
          {item.category}
        </span>
      </div>
      <h3 className="text-cream text-lg font-bold text-center mb-2" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
        {item.name}
      </h3>
      <div className="mt-auto pt-4 flex flex-col items-center">
        <p className="text-gold text-2xl font-bold mb-4">₹{Number(item.price).toFixed(2)}</p>
        
        {!cartItem ? (
          <button 
            onClick={() => onAdd(item)}
            className="w-full bg-gold text-primary font-bold py-2.5 rounded-xl hover:bg-gold/90 transition-all duration-200 active:scale-95"
          >
            Add to Cart
          </button>
        ) : (
          <div className="w-full flex items-center justify-between bg-surface border border-border rounded-xl p-1">
            <button 
              onClick={() => onUpdateQty(item.id, cartItem.quantity - 1)}
              className="w-8 h-8 flex items-center justify-center text-cream hover:bg-white/10 rounded-lg transition-colors"
            >
              -
            </button>
            <span className="font-bold text-cream">{cartItem.quantity}</span>
            <button 
              onClick={() => onUpdateQty(item.id, cartItem.quantity + 1)}
              className="w-8 h-8 flex items-center justify-center text-cream hover:bg-white/10 rounded-lg transition-colors"
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
