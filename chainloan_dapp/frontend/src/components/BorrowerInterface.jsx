import React, { useState, useContext, useEffect } from "react";
import { Web3Context } from "../context/Web3Context";
import { useToast } from "../context/ToastContext";
import { ethers } from "ethers";
import ERC20ABI from "../abis/ERC20.json";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

export default function BorrowerInterface() {
  const { account, contract, signer } = useContext(Web3Context);
  const { addToast, updateToast } = useToast();
  const [borrowAmount, setBorrowAmount] = useState("");
  const [collateralAmount, setCollateralAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [healthFactor, setHealthFactor] = useState(0);
  const [isApproved, setIsApproved] = useState(false);
  const [checkingAllowance, setCheckingAllowance] = useState(false);

  // Check allowance whenever collateral amount or account changes
  useEffect(() => {
    const checkAllowance = async () => {
      if (!contract || !account || !collateralAmount || parseFloat(collateralAmount) <= 0) {
        setIsApproved(false);
        return;
      }
      setCheckingAllowance(true);
      try {
        const collateralTokenAddr = await contract.collateralToken();
        const mockToken = new ethers.Contract(collateralTokenAddr, ERC20ABI, signer);
        const poolAddr = await contract.getAddress();
        const allowance = await mockToken.allowance(account, poolAddr);
        const required = ethers.parseEther(collateralAmount);
        setIsApproved(allowance >= required);
      } catch (e) {
        setIsApproved(false);
      } finally {
        setCheckingAllowance(false);
      }
    };
    checkAllowance();
  }, [contract, account, collateralAmount, signer]);

  // Health factor = (Collateral Value / Borrow Value) * 100
  useEffect(() => {
    const borrow = parseFloat(borrowAmount) || 0;
    const collateral = parseFloat(collateralAmount) || 0;
    if (borrow > 0) {
      setHealthFactor((collateral / borrow) * 100);
    } else {
      setHealthFactor(0);
    }
  }, [borrowAmount, collateralAmount]);

  const handleApprove = async () => {
    if (!account || !contract || !collateralAmount) return;
    setLoading(true);
    const toastId = addToast("Pending in MetaMask", "loading", 0);
    try {
      const collateralTokenAddr = await contract.collateralToken();
      const mockToken = new ethers.Contract(collateralTokenAddr, ERC20ABI, signer);
      const poolAddr = await contract.getAddress();
      // Approve a large amount so they don't need to re-approve often
      const tx = await mockToken.approve(poolAddr, ethers.parseEther(collateralAmount));
      updateToast(toastId, "Mining approval on Sepolia...", "loading", tx.hash);
      await tx.wait();
      updateToast(toastId, "Collateral approved! Now request your loan.", "success", tx.hash);
      setIsApproved(true);
    } catch (err) {
      console.error(err);
      updateToast(toastId, "Approval failed: " + (err.reason || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async (e) => {
    e.preventDefault();
    if (!account || !contract) return addToast("Connect wallet first", "error");
    setLoading(true);
    const toastId = addToast("Pending in MetaMask", "loading", 0);
    try {
      const tx = await contract.borrow(
        ethers.parseEther(borrowAmount),
        ethers.parseEther(collateralAmount)
      );
      updateToast(toastId, "Mining on Sepolia...", "loading", tx.hash);
      await tx.wait();
      updateToast(toastId, "Loan request successful!", "success", tx.hash);
      setBorrowAmount("");
      setCollateralAmount("");
      setIsApproved(false);
    } catch (err) {
      console.error(err);
      updateToast(toastId, "Borrow failed: " + (err.reason || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  const isHealthy = healthFactor >= 150;
  const canBorrow = isHealthy && isApproved && borrowAmount && collateralAmount;

  return (
    <div className="max-w-xl bg-white border border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-2 tracking-tight">
        <ArrowUpRight className="text-blue-600" /> Request Loan
      </h2>

      <form onSubmit={handleBorrow} className="space-y-6">
        <div>
          <label className="block text-sm font-bold uppercase mb-2">Requested Loan (ETH)</label>
          <div className="relative">
            <input
              type="number"
              step="0.00001"
              value={borrowAmount}
              onChange={(e) => setBorrowAmount(e.target.value)}
              placeholder="0.00"
              className="w-full border-2 border-black p-4 text-xl font-bold focus:outline-none focus:border-blue-600 transition-colors"
              required
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">ETH</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold uppercase mb-2">Collateral Amount (MOCK Token)</label>
          <div className="relative">
            <input
              type="number"
              step="0.001"
              value={collateralAmount}
              onChange={(e) => setCollateralAmount(e.target.value)}
              placeholder="0.00"
              className="w-full border-2 border-black p-4 text-xl font-bold focus:outline-none focus:border-blue-600 transition-colors"
              required
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">MOCK</span>
          </div>
        </div>

        {/* Health Factor Indicator */}
        {borrowAmount > 0 && (
          <div className="p-4 border border-black bg-gray-50">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold uppercase">Health Factor</span>
              <span className={`font-bold ${isHealthy ? 'text-green-600' : 'text-red-600'}`}>
                {healthFactor.toFixed(2)}%
              </span>
            </div>
            <div className="h-4 w-full bg-gray-200 overflow-hidden border border-black">
              <div
                className={`h-full ${isHealthy ? 'bg-green-500' : 'bg-red-500'} transition-all duration-300`}
                style={{ width: `${Math.min(healthFactor / 2, 100)}%` }}
              ></div>
            </div>
            <p className="text-xs mt-2 text-gray-600 font-medium">Minimum requirement is 150%. (1 MOCK = 1 ETH)</p>
          </div>
        )}

        {/* Step indicator */}
        {collateralAmount > 0 && isHealthy && (
          <div className="flex gap-4 items-center">
            <div className={`flex items-center gap-2 text-sm font-bold ${isApproved ? 'text-green-600' : 'text-gray-400'}`}>
              <CheckCircle2 size={16} />
              <span>Step 1: Approve MOCK</span>
            </div>
            <div className="h-px flex-1 bg-black/20"></div>
            <div className={`flex items-center gap-2 text-sm font-bold ${canBorrow ? 'text-black' : 'text-gray-400'}`}>
              <CheckCircle2 size={16} />
              <span>Step 2: Borrow ETH</span>
            </div>
          </div>
        )}

        {/* Two-step buttons */}
        {!isApproved && collateralAmount > 0 && isHealthy ? (
          <button
            type="button"
            onClick={handleApprove}
            disabled={loading || checkingAllowance}
            className="w-full bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white font-bold uppercase tracking-widest py-4 border-2 border-black transition-colors"
          >
            {loading ? "Processing..." : checkingAllowance ? "Checking..." : "Step 1: Approve MOCK Collateral"}
          </button>
        ) : (
          <button
            type="submit"
            disabled={loading || !canBorrow}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold uppercase tracking-widest py-4 border-2 border-black hover:-translate-y-1 transition-transform"
          >
            {loading ? "Processing..." : "Step 2: Request Loan"}
          </button>
        )}
      </form>
    </div>
  );
}
