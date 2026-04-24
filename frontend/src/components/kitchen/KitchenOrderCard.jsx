import React, { useEffect, useState } from 'react';

export default function KitchenOrderCard({ order, onUpdateStatus }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(order.created_at).getTime();
    const updateTimer = () => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [order.created_at]);

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  
  let timerColor = "text-success";
  let pulse = false;
  if (mins >= 10 && mins < 20) timerColor = "text-gold";
  if (mins >= 20) {
    timerColor = "text-danger";
    pulse = true;
  }

  const statusColors = {
    pending: "bg-danger/20 text-danger border-danger/30",
    preparing: "bg-gold/20 text-gold border-gold/30",
    served: "bg-success/20 text-success border-success/30",
  };

  return (
    <div className="bg-[#1a0e0e] border border-border rounded-2xl p-5 flex flex-col h-full shadow-lg">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-2xl font-bold text-cream">Order #{order.id}</h2>
          <div className="text-xl text-muted mt-1">Table {order.table_number || order.table_id}</div>
        </div>
        <div className={`px-3 py-1 rounded-lg border font-bold uppercase tracking-wider text-xs ${statusColors[order.status]}`}>
          {order.status}
        </div>
      </div>

      <div className={`text-3xl font-bold mb-5 flex items-center gap-2 ${timerColor} ${pulse ? 'animate-pulse' : ''}`}>
        ⏱️ {mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}
      </div>

      <div className="flex-1 space-y-3 mb-6 bg-black/40 rounded-xl p-4">
        {order.items?.map(item => (
          <div key={item.id} className="text-lg font-medium text-cream flex gap-3 border-b border-white/5 pb-2 last:border-0 last:pb-0">
            <span className="text-gold font-bold">{item.quantity}×</span>
            <span>{item.menu_item_name}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto">
        {order.status === 'pending' && (
          <button 
            onClick={() => onUpdateStatus(order.id, 'preparing')}
            className="w-full py-4 text-lg rounded-xl font-bold bg-[#e05c2a] text-white hover:opacity-90 active:scale-95 transition-all"
          >
            ▶ Start Preparing
          </button>
        )}
        {order.status === 'preparing' && (
          <button 
            onClick={() => onUpdateStatus(order.id, 'served')}
            className="w-full py-4 text-lg rounded-xl font-bold bg-success text-white hover:opacity-90 active:scale-95 transition-all"
          >
            ✅ Mark as Served
          </button>
        )}
        {order.status === 'served' && (
          <button 
            onClick={() => onUpdateStatus(order.id, 'paid')}
            className="w-full py-4 text-lg rounded-xl font-bold bg-info text-white hover:opacity-90 active:scale-95 transition-all"
          >
            💰 Mark as Paid
          </button>
        )}
      </div>
    </div>
  );
}
