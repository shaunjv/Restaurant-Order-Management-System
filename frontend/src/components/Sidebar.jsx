import React from "react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home", icon: "🌐", end: true },
  { to: "/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/menu", label: "Menu", icon: "🍽️" },
  { to: "/tables", label: "Tables", icon: "🪑" },
  { to: "/orders", label: "Orders", icon: "📋" },
  { to: "/ai-menu", label: "AI Menu", icon: "✨" },
  { to: "/kiosk", label: "New Order", icon: "🛒", special: "kiosk" },
  { to: "/kitchen", label: "Kitchen", icon: "🖥️", special: "kitchen" },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-surface border-r border-border flex flex-col z-40">
      {/* Brand */}
      <div className="py-6 px-5 border-b border-border">
        <h1
          className="text-gold text-xl font-bold leading-tight"
          style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "-0.5px" }}
        >
          Bella Vista
        </h1>
        <p className="text-muted text-xs mt-1">Management Portal</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto flex flex-col gap-1">
        {navItems.map(({ to, label, icon, end, special }) => {
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => {
                let base = "flex items-center gap-3 px-5 py-3 text-sm transition-all duration-200 ";
                
                if (special === "kiosk") {
                  const kioskBase = "mx-3 mt-2 rounded-xl border border-transparent font-bold ";
                  return base + kioskBase + (isActive 
                    ? "bg-gold text-primary" 
                    : "bg-gold/10 text-gold hover:bg-gold/20");
                } 
                
                if (special === "kitchen") {
                  const kitchenBase = "mt-4 border-l-2 font-bold ";
                  return base + kitchenBase + (isActive
                    ? "border-[#e05c2a] text-[#e05c2a] bg-[#e05c2a]/10"
                    : "border-transparent text-[#e05c2a]/70 hover:text-[#e05c2a] hover:bg-white/5");
                }

                return base + (isActive
                  ? "border-l-2 border-gold text-gold bg-gold/5"
                  : "border-l-2 border-transparent text-muted hover:text-cream hover:bg-white/5");
              }}
            >
              <span className={special === "kiosk" ? "text-lg" : "text-base"}>{icon}</span>
              <span className={special === "kiosk" ? "text-base" : "font-medium"}>{label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="py-4 px-5 border-t border-border">
        <p className="text-muted text-xs">v1.0.0</p>
      </div>
    </aside>
  );
}
