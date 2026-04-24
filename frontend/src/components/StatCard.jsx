import React from "react";

export default function StatCard({ icon, label, value, sub, borderColor }) {
  return (
    <div
      className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden flex flex-col gap-2"
      style={{ borderTop: `3px solid ${borderColor}` }}
    >
      {/* Background decoration */}
      <span className="absolute top-3 right-4 text-5xl opacity-10 select-none pointer-events-none">
        {icon}
      </span>

      {/* Icon */}
      <span className="text-2xl mb-1">{icon}</span>

      {/* Label */}
      <p className="text-xs text-muted uppercase tracking-widest font-semibold">
        {label}
      </p>

      {/* Value */}
      <p
        className="font-baskerville text-4xl font-bold text-cream leading-none"
        style={{ fontFamily: "'Libre Baskerville', Georgia, serif" }}
      >
        {value}
      </p>

      {/* Sub */}
      {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
    </div>
  );
}
