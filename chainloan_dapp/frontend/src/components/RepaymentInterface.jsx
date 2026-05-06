import React, { useState, useContext, useEffect } from "react";
import { Web3Context } from "../context/Web3Context";
import { useToast } from "../context/ToastContext";
import { ethers } from "ethers";

export default function RepaymentInterface() {
  const { account, contract } = useContext(Web3Context);
  const { addToast, updateToast } = useToast();
  const [loanData, setLoanData] = useState(null);
  const [totalOwed, setTotalOwed] = useState("0");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (contract && account) {
      const fetchLoan = async () => {
        try {
          const loan = await contract.loans(account);
          const required = await contract.getTotalRepayment(account);
          
          setLoanData({
            borrowedAmount: ethers.formatEther(loan.borrowedAmount),
            collateralAmount: ethers.formatEther(loan.collateralAmount)
          });
          setTotalOwed(ethers.formatEther(required));
        } catch (err) {
          console.error("Failed to fetch loan data", err);
        }
      };
      fetchLoan();
      const interval = setInterval(fetchLoan, 10000);
      return () => clearInterval(interval);
    }
  }, [contract, account]);

  const handleRepay = async () => {
    if (!contract || parseFloat(totalOwed) <= 0) return;
    setLoading(true);
    const toastId = addToast("Pending in MetaMask", "loading", 0);
    try {
      const tx = await contract.repay({ value: ethers.parseEther(totalOwed) });
      updateToast(toastId, "Mining on Sepolia...", "loading", tx.hash);
      await tx.wait();
      updateToast(toastId, "Loan fully repaid. Collateral returned.", "success", tx.hash);
      setTotalOwed("0");
    } catch (err) {
      console.error(err);
      updateToast(toastId, "Repayment failed: " + (err.reason || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  if (!loanData || parseFloat(loanData.borrowedAmount) === 0) {
    return (
      <div className="p-8 border border-black bg-white text-center font-bold tracking-widest text-gray-500 uppercase">
        No active loans found.
      </div>
    );
  }

  return (
    <div className="bg-white border text-black border-black shadow-[8px_8px_0px_0px_rgba(37,99,235,1)]">
      <div className="p-6 border-b border-black flex justify-between items-center bg-gray-50">
        <h3 className="font-black uppercase tracking-widest text-lg">Active Loan Overview</h3>
        <span className="bg-black text-white px-3 py-1 text-xs font-bold uppercase">Repayment Required</span>
      </div>
      
      <div className="p-6 md:flex justify-between items-center">
        <div className="space-y-4 flex-1">
          <div className="grid grid-cols-2 gap-4 max-w-sm">
            <div>
              <p className="text-xs font-bold uppercase text-gray-500">Principal</p>
              <p className="text-xl font-bold">{loanData.borrowedAmount} ETH</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-gray-500">Locked Collateral</p>
              <p className="text-xl font-bold">{loanData.collateralAmount} MOCK</p>
            </div>
            <div className="col-span-2 pt-2 border-t border-dashed border-gray-300">
              <p className="text-sm font-bold uppercase text-gray-600 mb-1">Total Due (Inc. Interest)</p>
              <p className="text-3xl font-black text-blue-600">{totalOwed} ETH</p>
            </div>
          </div>
        </div>
        
        <div className="mt-8 md:mt-0 md:ml-8 border-l-0 md:border-l border-t md:border-t-0 border-black pt-6 md:pt-0 pl-0 md:pl-8 flex flex-col items-start md:items-end">
          <p className="text-sm font-medium text-gray-600 mb-4 max-w-xs md:text-right">
            Repaying your full loan balance will immediately unlock and return your collateral.
          </p>
          <button
            onClick={handleRepay}
            disabled={loading}
            className="w-full md:w-auto px-8 py-4 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-800 disabled:bg-gray-300 transition-colors"
          >
            {loading ? "Processing..." : "Repay Loan In Full"}
          </button>
        </div>
      </div>
    </div>
  );
}
