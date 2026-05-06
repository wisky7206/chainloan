import React, { useContext, useRef } from "react";
import { Web3Context } from "../context/Web3Context";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Shield, Zap, CircleDollarSign, LockKeyhole, Coins, TrendingUp } from "lucide-react";

export default function LandingPage() {
  const { account, connectWallet } = useContext(Web3Context);
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const connectingRef = useRef(false);

  const handleGetLoan = async () => {
    if (account) {
      navigate("/dashboard");
      return;
    }
    if (connectingRef.current) return;
    connectingRef.current = true;
    try {
      await connectWallet();
      // After successful connection, navigate
      navigate("/dashboard");
    } finally {
      connectingRef.current = false;
    }
  };

  // Parallax background effects
  const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const rotate1 = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const rotate2 = useTransform(scrollYProgress, [0, 1], [0, -90]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-black overflow-hidden relative selection:bg-black selection:text-white">
      {/* Navbar overlay for landing page only */}
      <nav className="absolute top-0 w-full z-50 p-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-black text-white flex items-center justify-center font-black text-xl shadow-[4px_4px_0px_0px_rgba(37,99,235,1)]">C</div>
          <span className="font-black text-2xl tracking-tighter">ChainLoan</span>
        </div>
        <button 
          onClick={handleGetLoan}
          className="bg-white border-2 border-black max-sm:hidden px-6 py-2 font-bold uppercase tracking-widest text-sm hover:bg-black hover:text-white transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
        >
          Launch App
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 border-b-4 border-black">
        {/* Animated Background Elements */}
        <motion.div style={{ y: y1, rotate: rotate1 }} className="absolute -left-20 top-20 w-64 h-64 border-8 border-blue-600 border-dashed opacity-20 pointer-events-none rounded-full" />
        <motion.div style={{ y: y2, rotate: rotate2 }} className="absolute -right-10 bottom-20 w-48 h-48 bg-black opacity-5 pointer-events-none" />
        
        <div className="max-w-5xl w-full mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pt-20">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="space-y-8"
          >
            <div className="inline-flex items-center px-4 py-2 border-2 border-black bg-blue-100 font-bold uppercase text-sm tracking-wide shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <Zap size={16} className="text-blue-600 mr-2" /> Live on Sepolia Testnet
            </div>
            
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.9]">
              Unlock <br/>
              <span className="text-transparent border-text relative before:content-['Instant'] before:absolute before:text-blue-600 before:top-1 before:left-1 -z-10 z-10">Instant</span> <br/>
              Liquidity.
            </h1>
            
            <p className="text-xl md:text-2xl font-medium tracking-tight text-gray-700 max-w-lg">
              Borrow ETH against your tokens or supply liquidity to earn a fixed 5% APY. Fully decentralized, permissionless, and open-source.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button 
                onClick={handleGetLoan}
                className="group relative inline-flex items-center gap-4 bg-blue-600 text-white px-8 py-5 text-lg font-bold uppercase tracking-widest border-4 border-black hover:bg-black transition-colors shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-2 hover:translate-y-2"
              >
                Get A Loan
                <ArrowRight className="group-hover:translate-x-2 transition-transform" />
              </button>
            </div>
          </motion.div>

          {/* Hero Abstract Graphic */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:block relative"
          >
            <div className="absolute inset-0 bg-blue-600 translate-x-12 translate-y-12 border-4 border-black"></div>
            <div className="absolute inset-0 bg-gray-200 translate-x-6 translate-y-6 border-4 border-black"></div>
            <div className="relative bg-white border-4 border-black p-8 flex flex-col gap-6">
              <div className="flex justify-between items-end border-b-2 border-black pb-4">
                <span className="font-bold uppercase tracking-widest text-sm text-gray-500">Provide ETH</span>
                <span className="text-4xl font-black">+5.00% <span className="text-lg">APY</span></span>
              </div>
              <div className="flex justify-between items-end border-b-2 border-black pb-4">
                <span className="font-bold uppercase tracking-widest text-sm text-gray-500">Borrow Rate</span>
                <span className="text-4xl font-black text-red-600">-5.00% <span className="text-lg">APR</span></span>
              </div>
              <div className="flex justify-between items-end">
                <span className="font-bold uppercase tracking-widest text-sm text-gray-500">Total Value Locked</span>
                <span className="text-4xl font-black">24,500 <span className="text-lg">ETH</span></span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Marquee Banner */}
      <div className="border-b-4 border-black bg-blue-600 text-white py-4 overflow-hidden flex whitespace-nowrap">
        <motion.div 
          animate={{ x: [0, -1000] }}
          transition={{ repeat: Infinity, ease: "linear", duration: 20 }}
          className="flex gap-12 uppercase font-black text-2xl tracking-widest shrink-0 px-6"
        >
          <span>100% On-Chain</span> <span>•</span> <span>Zero Intermediaries</span> <span>•</span> <span>Immutable Code</span> <span>•</span> <span>Algorithmic Rates</span> <span>•</span>
          <span>100% On-Chain</span> <span>•</span> <span>Zero Intermediaries</span> <span>•</span> <span>Immutable Code</span> <span>•</span> <span>Algorithmic Rates</span> <span>•</span>
        </motion.div>
      </div>

      {/* Features Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-5xl md:text-6xl font-black tracking-tighter uppercase mb-6">How It Works</h2>
          <p className="text-xl font-medium text-gray-600 max-w-2xl mx-auto">A hyper-efficient engine for peer-to-peer liquidity matching. Designed to protect lenders and empower borrowers.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<LockKeyhole size={40} />}
            title="Over-Collateralized"
            desc="All loans require a minimum 150% Health Factor in MOCK tokens. If it drops below, liquidators secure the pool."
            delay={0.1}
          />
          <FeatureCard 
            icon={<Coins size={40} />}
            title="Receipt Tokens"
            desc="Deposit ETH and instantly receive clETH tokens representing your share of the global liquidity pool."
            delay={0.2}
          />
          <FeatureCard 
            icon={<TrendingUp size={40} />}
            title="Algorithmic Interest"
            desc="Interest is calculated algorithmically based on real-time supply and demand, locked at 5% annually."
            delay={0.3}
          />
        </div>
      </section>

      {/* Footer CTA */}
      <section className="border-t-4 border-black bg-black text-white py-32 px-4 text-center">
        <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase mb-8">Ready to jump in?</h2>
        <button 
          onClick={handleGetLoan}
          className="inline-block bg-white text-black px-12 py-6 text-2xl font-black uppercase tracking-widest border-4 border-black hover:bg-blue-600 hover:text-white transition-colors hover:scale-105 active:scale-95"
        >
          Launch Application
        </button>
      </section>
      
      {/* Global Style overrides for the stroke text effect */}
      <style dangerouslySetInnerHTML={{__html: `
        .border-text {
          -webkit-text-stroke: 2px black;
          color: transparent;
        }
      `}} />
    </div>
  );
}

function FeatureCard({ icon, title, desc, delay }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-2 hover:shadow-[12px_12px_0px_0px_rgba(37,99,235,1)] transition-all group"
    >
      <div className="w-16 h-16 bg-blue-100 border-2 border-black flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
        {icon}
      </div>
      <h3 className="text-2xl font-black uppercase tracking-tight mb-4">{title}</h3>
      <p className="font-medium text-gray-600 leading-relaxed text-lg">{desc}</p>
    </motion.div>
  );
}
