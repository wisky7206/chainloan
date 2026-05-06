import React, { useState, useContext } from "react";
import { Web3Context } from "../context/Web3Context";
import { useToast } from "../context/ToastContext";
import { ethers } from "ethers";
import { ArrowDownCircle } from "lucide-react";

export default function LenderInterface() {
  const { account, contract } = useContext(Web3Context);
  const { addToast, updateToast } = useToast();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDeposit = async (e) => {
    e.preventDefault();
    if (!account || !contract) return addToast("Connect wallet first", "error");
    if (parseFloat(amount) <= 0) return addToast("Amount must be greater than 0", "error");

    setLoading(true);
    const toastId = addToast("Pending in MetaMask", "loading", 0);
    try {
      const tx = await contract.deposit({ value: ethers.parseEther(amount) });
      updateToast(toastId, "Mining on Sepolia...", "loading", tx.hash);
      await tx.wait();
      updateToast(toastId, "Transaction Successful!", "success", tx.hash);
      setAmount("");
    } catch (err) {
      console.error(err);
      updateToast(toastId, "Deposit failed: " + (err.reason || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl bg-white border border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-2 tracking-tight">
        <ArrowDownCircle className="text-blue-600" /> Supply Liquidity
      </h2>
      
      <p className="text-gray-600 mb-8 font-medium">
        Deposit ETH into the ChainLoan protocol to start earning interest immediately.
      </p>

      <form onSubmit={handleDeposit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold uppercase mb-2">Deposit Amount (ETH)</label>
          <div className="relative">
            <input
              type="number"
              step="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full border-2 border-black p-4 text-xl font-bold focus:outline-none focus:border-blue-600 transition-colors"
              required
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">ETH</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !amount || parseFloat(amount) <= 0}
          className="w-full bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white font-bold uppercase tracking-widest py-4 border-2 border-transparent hover:border-black transition-all"
        >
          {loading ? "Processing..." : "Deposit"}
        </button>
      </form>
    </div>
  );
}
