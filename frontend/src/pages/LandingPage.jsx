import React from 'react';
import Spline from '@splinetool/react-spline';
import { Link } from 'react-router-dom';

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", desc: "Overview & Analytics" },
  { to: "/menu", label: "Menu Management", icon: "🍽️", desc: "Edit items & categories" },
  { to: "/kiosk", label: "Kiosk Mode", icon: "🛒", desc: "Self-service ordering" },
  { to: "/orders", label: "Order Tracking", icon: "📋", desc: "Live order status" },
  { to: "/tables", label: "Table Management", icon: "🪑", desc: "Floor plan & seating" },
  { to: "/ai-menu", label: "AI Analytics", icon: "✨", desc: "Smart recommendations" },
];

export default function LandingPage() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black font-sans">
      {/* 3D Background Layer */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <Spline scene="https://prod.spline.design/PtL78LQLdrrzsI8m/scene.splinecode" />
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center pt-[45vh] pb-12 px-6">
        
        {/* Navigation Grid (Layered over Spline) */}
        <div className="w-full max-w-5xl pointer-events-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {navItems.map((item) => (
              <Link 
                key={item.to} 
                to={item.to}
                className="group relative flex items-center p-5 space-x-5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/30 rounded-2xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,255,255,0.05)]"
              >
                <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 bg-white/10 rounded-full text-xl group-hover:scale-110 group-hover:bg-[#d4af37]/20 transition-all duration-300">
                  {item.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white tracking-wide group-hover:text-[#d4af37] transition-colors">
                    {item.label}
                  </h3>
                  <p className="text-sm text-gray-400 mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Back to Site Helper (Optional) */}
        <div className="mt-auto pointer-events-none">
          <p className="text-white/30 text-xs tracking-widest uppercase">
            Select a module to enter
          </p>
        </div>

      </div>
    </div>
  );
}
