import React from "react";
import Sidebar from "./Sidebar";

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-primary">
      <Sidebar />
      <main className="ml-[240px] flex-1 min-h-screen bg-primary text-cream p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
