import React from "react";

const colorMap = {
  available: "bg-success/20 text-success",
  occupied: "bg-gold/20 text-gold",
  reserved: "bg-purple/20 text-purple",
  pending: "bg-gold/20 text-gold",
  preparing: "bg-info/20 text-info",
  served: "bg-success/20 text-success",
  paid: "bg-success/20 text-success",
  cancelled: "bg-danger/20 text-danger",
};

export default function Badge({ status }) {
  const classes = colorMap[status] || "bg-muted/20 text-muted";
  return (
    <span
      className={`inline-block text-xs uppercase font-semibold px-3 py-1 rounded-full tracking-wider ${classes}`}
    >
      {status}
    </span>
  );
}
