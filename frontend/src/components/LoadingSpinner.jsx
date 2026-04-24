import React from "react";

const sizeMap = {
  sm: "w-6 h-6 border-2",
  md: "w-10 h-10 border-2",
  lg: "w-16 h-16 border-4",
};

export default function LoadingSpinner({ size = "md" }) {
  const classes = sizeMap[size] || sizeMap.md;
  return (
    <div className="flex items-center justify-center w-full py-8">
      <div
        className={`${classes} border-gold border-t-transparent rounded-full animate-spin`}
      />
    </div>
  );
}
