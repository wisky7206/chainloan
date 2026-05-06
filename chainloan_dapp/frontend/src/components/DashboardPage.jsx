import React, { useContext, useEffect } from "react";
import Dashboard from "./Dashboard";
import { Web3Context } from "../context/Web3Context";
import { useNavigate } from "react-router-dom";

export default function DashboardPage() {
  const { account } = useContext(Web3Context);
  const navigate = useNavigate();

  useEffect(() => {
    // If user disconnects or refreshes without an active session, kick them back
    if (!account) {
      navigate("/");
    }
  }, [account, navigate]);

  if (!account) return null; // Prevent flash before redirect

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-black uppercase tracking-tight">Overview</h1>
        <p className="text-gray-600 font-medium mt-1">Manage your centralized liquidity dynamically.</p>
      </div>
      <Dashboard />
    </div>
  );
}
