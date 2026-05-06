import React, { useContext } from "react";
import { Web3Context } from "../context/Web3Context";
import { Wallet, Globe, LogOut } from "lucide-react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const { account, connectWallet, network } = useContext(Web3Context);

  const isSepolia = network === "11155111" || network === "31337";

  return (
    <nav className="border-b border-black bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 bg-blue-600 text-white flex items-center justify-center font-bold text-lg">C</div>
          <span className="font-bold text-xl tracking-tight">ChainLoan</span>
        </Link>

        <div className="flex items-center gap-4">
          {account && (
            <div
              className={`flex items-center gap-2 px-3 py-1 text-sm font-medium border ${
                isSepolia ? "border-green-600 text-green-700 bg-green-50" : "border-red-600 text-red-700 bg-red-50"
              }`}
            >
              <Globe size={16} />
              {isSepolia ? "Sepolia Testnet" : "Wrong Network"}
            </div>
          )}

          {account ? (
            <div className="px-4 py-2 bg-black text-white text-sm font-medium flex items-center gap-2">
              <Wallet size={16} />
              {account.substring(0, 6)}...{account.substring(account.length - 4)}
            </div>
          ) : (
            <button
              onClick={connectWallet}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Wallet size={16} />
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
