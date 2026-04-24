import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import { ToastSystem } from "./components/Toast";
import Dashboard from "./pages/Dashboard";
import Menu from "./pages/Menu";
import Tables from "./pages/Tables";
import Orders from "./pages/Orders";
import AiMenu from "./pages/AiMenu";
import Kiosk from "./pages/Kiosk";
import Kitchen from "./pages/Kitchen";

export default function App() {
  return (
    <BrowserRouter>
      <ToastSystem>
        <Routes>
          <Route path="/kitchen" element={<Kitchen />} />
          <Route path="/" element={<Layout><Dashboard /></Layout>} />
          <Route path="/menu" element={<Layout><Menu /></Layout>} />
          <Route path="/tables" element={<Layout><Tables /></Layout>} />
          <Route path="/orders" element={<Layout><Orders /></Layout>} />
          <Route path="/ai-menu" element={<Layout><AiMenu /></Layout>} />
          <Route path="/kiosk" element={<Layout><Kiosk /></Layout>} />
        </Routes>
      </ToastSystem>
    </BrowserRouter>
  );
}
