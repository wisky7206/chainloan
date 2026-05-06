import React, { useState, useContext, useEffect } from "react";
import { Web3Context } from "../context/Web3Context";
import { ethers } from "ethers";
import LenderInterface from "./LenderInterface";
import BorrowerInterface from "./BorrowerInterface";
import RepaymentInterface from "./RepaymentInterface";
import ERC20ABI from "../abis/ERC20.json";
import { Activity, Coins, Percent } from "lucide-react";

export default function Dashboard() {
  const { account, contract, provider } = useContext(Web3Context);
  const [activeTab, setActiveTab] = useState("lend");
  const [portfolio, setPortfolio] = useState({ deposits: "0", loans: "0", interest: "0" });

  useEffect(() => {
    if (contract && account && provider) {
      const fetchPortfolio = async () => {
        try {
          // Get ReceiptToken address from the LendingPool contract
          const receiptTokenAddr = await contract.receiptToken();
          const receiptToken = new ethers.Contract(receiptTokenAddr, ERC20ABI, provider);
          const depositBalance = await receiptToken.balanceOf(account);

          const loansData = await contract.loans(account);
          const borrowedAmount = ethers.formatEther(loansData.borrowedAmount);
          const totalOwed = await contract.getTotalRepayment(account);
          const interest = ethers.formatEther(totalOwed - loansData.borrowedAmount);

          setPortfolio({
            deposits: ethers.formatEther(depositBalance),
            loans: borrowedAmount,
            interest: interest
          });
        } catch (e) {
          console.error("Failed to read portfolio", e);
        }
      };

      fetchPortfolio();
      const interval = setInterval(fetchPortfolio, 15000);
      return () => clearInterval(interval);
    }
  }, [contract, account, provider]);

  // Helper to format large decimals nicely
  const formatValue = (valStr) => {
    if (!valStr || isNaN(valStr)) return "0";
    const num = parseFloat(valStr);
    if (num === 0) return "0";
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 }).format(num);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Portfolio Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 border border-black bg-white flex flex-col gap-2 relative">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-500">
            <Coins size={16} /> Active Deposits
          </div>
          <div className="text-4xl font-extrabold tracking-tighter truncate overflow-hidden text-ellipsis" title={`${portfolio.deposits} ETH`}>
            {formatValue(portfolio.deposits)} <span className="text-lg font-bold text-gray-400">ETH</span>
          </div>
          <div className="absolute top-0 right-0 w-4 h-4 bg-green-500 border-l border-b border-black"></div>
        </div>

        <div className="p-6 border border-black bg-white flex flex-col gap-2 relative">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-500">
            <Activity size={16} /> Active Loans
          </div>
          <div className="text-4xl font-extrabold tracking-tighter truncate overflow-hidden text-ellipsis" title={`${portfolio.loans} ETH`}>
            {formatValue(portfolio.loans)} <span className="text-lg font-bold text-gray-400">ETH</span>
          </div>
        </div>

        <div className="p-6 border border-black bg-white flex flex-col gap-2 relative">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-500">
            <Percent size={16} /> Accrued Interest
          </div>
          <div className="text-4xl font-extrabold tracking-tighter text-blue-600 truncate overflow-hidden text-ellipsis" title={`${portfolio.interest} ETH`}>
            {formatValue(portfolio.interest)} <span className="text-lg font-bold text-gray-400">ETH</span>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section>
        <div className="flex border-b border-black mb-6">
          <button
            onClick={() => setActiveTab("lend")}
            className={`px-8 py-3 font-bold uppercase tracking-wide text-sm border-r border-black border-t border-l ${
              activeTab === "lend" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"
            }`}
          >
            Lend
          </button>
          <button
            onClick={() => setActiveTab("borrow")}
            className={`px-8 py-3 font-bold uppercase tracking-wide text-sm border-r border-black border-t px-8 ${
              activeTab === "borrow" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"
            }`}
          >
            Borrow
          </button>
          <button
            onClick={() => setActiveTab("manage")}
            className={`px-8 py-3 font-bold uppercase tracking-wide text-sm border-r border-black border-t px-8 ${
              activeTab === "manage" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"
            }`}
          >
            Manage Loans
          </button>
        </div>

        {activeTab === "lend" && <LenderInterface />}
        {activeTab === "borrow" && <BorrowerInterface />}
        {activeTab === "manage" && <RepaymentInterface />}
      </section>
    </div>
  );
}
