import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { fetchDashboard } from "../services/api";
import StatCard from "../components/StatCard";
import Badge from "../components/Badge";
import { DashboardSkeleton } from "../components/Skeleton";

const PIE_COLORS = ["#d4a853", "#c4603a", "#4a9e6a", "#4a7fb5", "#8b5cf6"];

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatDay(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-xl px-4 py-2 text-sm">
        <p className="text-muted">{label}</p>
        <p className="text-gold font-bold">₹{Number(payload[0].value).toFixed(2)}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetchDashboard();
        setData(res);
      } catch (e) {
        setError("Failed to load dashboard data. Is the backend running?");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="bg-danger/10 border border-danger rounded-2xl p-6 text-danger">
        <p className="font-bold mb-1">⚠️ Dashboard Error</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  const stats        = data?.stats        ?? {};
  const recentOrders = data?.recent_orders ?? [];
  const popularItems = data?.popular_items ?? [];
  const revenueByDay = data?.revenue_by_day ?? [];

  const activeOrders   = (stats?.pending_orders ?? 0) + (stats?.preparing_orders ?? 0);
  const totalTables    = (stats?.tables_occupied ?? 0) + (stats?.tables_available ?? 0) + (stats?.tables_reserved ?? 0);

  const revenueData = revenueByDay.map((d) => ({
    ...d,
    day:     formatDay(d.date),
    revenue: Number(d.revenue),
  }));

  const pieData = popularItems.map((item) => ({
    name:  item.name,
    value: Number(item.total_ordered),
  }));

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-cream" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
          Dashboard
        </h1>
        <p className="text-muted text-sm mt-1">Live overview of Bella Vista operations</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          icon="💰"
          label="Revenue Today"
          value={`₹${Number(stats?.revenue_today ?? 0).toFixed(2)}`}
          borderColor="#d4a853"
        />
        <StatCard
          icon="📋"
          label="Active Orders"
          value={activeOrders}
          sub={`${stats?.pending_orders ?? 0} pending · ${stats?.preparing_orders ?? 0} preparing`}
          borderColor="#c4603a"
        />
        <StatCard
          icon="🪑"
          label="Tables Available"
          value={`${stats?.tables_available ?? 0} / ${totalTables}`}
          sub={`${stats?.tables_occupied ?? 0} occupied · ${stats?.tables_reserved ?? 0} reserved`}
          borderColor="#4a9e6a"
        />
        <StatCard
          icon="✅"
          label="Orders Today"
          value={stats?.total_orders_today ?? 0}
          borderColor="#4a7fb5"
        />
      </div>

      {/* Charts row */}
      <div className="flex flex-col xl:flex-row gap-5">
        {/* Bar chart */}
        <div className="bg-card border border-border rounded-2xl p-6 flex-[3]">
          <h2 className="text-lg font-bold text-cream mb-4" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
            Weekly Revenue
          </h2>
          {revenueData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted gap-2">
              <span className="text-4xl">📊</span>
              <p className="text-sm">No revenue data yet — complete some orders with status <strong className="text-gold">paid</strong>.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={revenueData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a271f" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#7a7060", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#7a7060", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(212,168,83,0.05)" }} />
                <Bar dataKey="revenue" fill="#d4a853" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        <div className="bg-card border border-border rounded-2xl p-6 flex-[2]">
          <h2 className="text-lg font-bold text-cream mb-4" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
            Popular Items
          </h2>
          {pieData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted gap-2">
              <span className="text-4xl">🍽️</span>
              <p className="text-sm">No order data yet.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Legend
                  formatter={(value) => (
                    <span style={{ color: "#ede8de", fontSize: 11 }}>{value}</span>
                  )}
                />
                <Tooltip
                  contentStyle={{
                    background: "#1e1c17",
                    border: "1px solid #2a271f",
                    borderRadius: 10,
                    color: "#ede8de",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent orders table */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <h2 className="text-lg font-bold text-cream mb-4" style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}>
          Recent Orders
        </h2>
        {recentOrders.length === 0 ? (
          <p className="text-muted text-sm text-center py-4">No recent orders.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted uppercase text-xs tracking-wider border-b border-border">
                  <th className="pb-3 pr-4">Order ID</th>
                  <th className="pb-3 pr-4">Table</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Time</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order, i) => (
                  <tr
                    key={order.id}
                    className={`border-b border-border/50 transition-colors ${
                      i % 2 === 0 ? "bg-transparent" : "bg-white/[0.02]"
                    } hover:bg-gold/5`}
                  >
                    <td className="py-3 pr-4 text-gold font-mono font-semibold">
                      #ORD-{order.id}
                    </td>
                    <td className="py-3 pr-4 text-cream">Table {order.table_number}</td>
                    <td className="py-3 pr-4 text-cream font-semibold">
                      ₹{Number(order.total_amount ?? 0).toFixed(2)}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge status={order.status} />
                    </td>
                    <td className="py-3 text-muted">{timeAgo(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
