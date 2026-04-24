import React from "react";

/**
 * Skeleton loading placeholder with gold shimmer effect.
 *
 * Props:
 *   variant  – 'card' | 'text' | 'chart'  (default: 'text')
 *   count    – number of skeleton rows to render (only for 'text' variant)
 *   className – extra Tailwind classes
 */
export default function Skeleton({ variant = "text", count = 3, className = "" }) {
  if (variant === "card") {
    return (
      <div
        className={`skeleton-shimmer rounded-2xl h-36 w-full ${className}`}
        aria-hidden="true"
      />
    );
  }

  if (variant === "chart") {
    return (
      <div className={`skeleton-shimmer rounded-2xl w-full h-64 ${className}`} aria-hidden="true" />
    );
  }

  // 'text' variant — stacked rows
  return (
    <div className={`flex flex-col gap-3 ${className}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="skeleton-shimmer rounded-lg h-4"
          style={{ width: i % 3 === 2 ? "60%" : "100%" }}
        />
      ))}
    </div>
  );
}

/**
 * Pre-built dashboard skeleton that mirrors the real layout.
 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading dashboard…">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="skeleton-shimmer rounded-lg h-8 w-56" />
        <div className="skeleton-shimmer rounded-lg h-4 w-72" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} variant="card" />
        ))}
      </div>

      {/* Charts row */}
      <div className="flex flex-col xl:flex-row gap-5">
        <div className="flex-[3]">
          <Skeleton variant="chart" />
        </div>
        <div className="flex-[2]">
          <Skeleton variant="chart" />
        </div>
      </div>

      {/* Recent orders */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="skeleton-shimmer rounded-lg h-6 w-40 mb-5" />
        <Skeleton variant="text" count={5} />
      </div>
    </div>
  );
}
