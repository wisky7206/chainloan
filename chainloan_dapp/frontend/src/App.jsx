import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import LandingPage from "./components/LandingPage";
import DashboardPage from "./components/DashboardPage";
import Navbar from "./components/Navbar";
import { Web3Provider } from "./context/Web3Context";
import { ToastProvider, useToast } from "./context/ToastContext";

// Need a layout component so we can use hooks like useLocation inside Router
function AppLayout() {
  const location = useLocation();
  const isLandingPage = location.pathname === "/";

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-blue-600 selection:text-white flex flex-col">
      {!isLandingPage && <Navbar />}
      <main className={`flex-1 ${!isLandingPage ? "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 w-full" : ""}`}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <Web3Provider>
        <Router>
          <AppLayout />
        </Router>
      </Web3Provider>
    </ToastProvider>
  );
}

export default App;
