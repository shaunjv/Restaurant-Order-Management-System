import React, { useState, useEffect } from 'react';
import { fetchOrders, updateOrderStatus } from '../services/api';
import KitchenOrderCard from '../components/kitchen/KitchenOrderCard';
import LoadingSpinner from '../components/LoadingSpinner';

const TABS = [
  { id: 'all', label: 'All Active' },
  { id: 'pending', label: 'Pending 🔴' },
  { id: 'preparing', label: 'Preparing 🟡' },
  { id: 'served', label: 'Served 🟢' }
];

export default function Kitchen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(0);

  const loadOrders = async () => {
    try {
      const data = await fetchOrders();
      setOrders(data.filter(o => ['pending', 'preparing', 'served'].includes(o.status)));
      setLastUpdated(0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(() => {
      loadOrders();
    }, 30000); // 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setLastUpdated(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await updateOrderStatus(id, newStatus);
      await loadOrders();
    } catch (e) {
      console.error(e);
    }
  };

  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredOrders = orders.filter(o => activeTab === 'all' || o.status === activeTab);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-cream flex flex-col font-sans">
      <header className="bg-[#1a0e0e] border-b border-[#e05c2a]/30 p-4 flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-3xl font-bold text-[#e05c2a]" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
          👨‍🍳 Kitchen Display
        </h1>
        <div className="text-2xl font-bold tracking-widest">
          {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted">Last updated: {lastUpdated}s ago</div>
          <button 
            onClick={() => { setLoading(true); loadOrders(); }}
            className="px-4 py-2 bg-[#e05c2a]/20 text-[#e05c2a] rounded-lg font-bold hover:bg-[#e05c2a]/40 transition-colors"
          >
            Refresh
          </button>
          <div className="bg-[#e05c2a] text-white px-4 py-2 rounded-lg font-bold text-lg">
            {orders.length} Active
          </div>
        </div>
      </header>

      <div className="p-6 flex-1 overflow-y-auto">
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          {TABS.map(tab => {
            const count = tab.id === 'all' ? orders.length : orders.filter(o => o.status === tab.id).length;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 rounded-xl font-bold text-lg transition-all flex items-center gap-3 ${
                  activeTab === tab.id 
                    ? 'bg-[#e05c2a] text-white' 
                    : 'bg-[#1a0e0e] text-muted hover:text-cream border border-white/5'
                }`}
              >
                {tab.label}
                <span className={`px-2 py-0.5 rounded-full text-sm ${activeTab === tab.id ? 'bg-white/20' : 'bg-black/50'}`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-success">
            <div className="text-7xl mb-6">✅</div>
            <h2 className="text-4xl font-bold">All caught up! No active orders.</h2>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-6">
            {filteredOrders.map(order => (
              <KitchenOrderCard 
                key={order.id} 
                order={order} 
                onUpdateStatus={handleUpdateStatus} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
