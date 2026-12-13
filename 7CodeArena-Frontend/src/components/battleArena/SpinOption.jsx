import React, { useState } from 'react';
import { Crown, Package, RotateCcw, MousePointer2, LayoutGrid, X } from 'lucide-react';
import SpinOverlay from "./Spin"; // Importing your functional wheel logic

const TABS = [
  { id: 'boxes', label: 'Boxes', icon: Package },
  { id: 'golden', label: 'Golden Spin', icon: LayoutGrid },
  { id: 'spin', label: 'Spin', icon: RotateCcw, badge: 1 },
  { id: 'scratch', label: 'Scratch', icon: MousePointer2 },
];

export default function GameDashboard() {
  const [activeTab, setActiveTab] = useState('spin');

  // Logic to switch between different game modes
  const renderGameContent = () => {
    switch (activeTab) {
      case 'spin':
        return <SpinOverlay />;
      default:
        return (
          <div className="flex flex-col items-center justify-center text-gray-500 animate-pulse">
            <LayoutGrid size={48} className="mb-2 opacity-20" />
            <p className="font-bold italic uppercase tracking-widest text-sm">Coming Soon</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gradient-to-b from-[#0e3b6d] to-[#041122] p-4 font-sans">
      <div className="flex w-full max-w-5xl h-[600px] bg-[#1a1a1a] rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-gray-800 relative">
        
        {/* Sidebar Nav */}
        <nav className="flex flex-col w-24 md:w-32 bg-[#252525] border-r border-white/5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-6 border-b border-white/5 transition-all duration-300
                ${activeTab === tab.id 
                  ? 'bg-gradient-to-r from-blue-600/20 to-transparent border-l-4 border-l-yellow-500 text-white' 
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'}
              `}
            >
              {tab.badge && (
                <span className="absolute top-4 right-4 bg-green-500 text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center border-2 border-[#252525] shadow-lg">
                  {tab.badge}
                </span>
              )}
              <tab.icon size={26} className={activeTab === tab.id ? "drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" : ""} />
              <span className="text-[10px] uppercase font-black mt-2 tracking-tighter">
                {tab.label}
              </span>
            </button>
          ))}
        </nav>

        {/* Main Game Stage */}
        <main className="flex-1 relative bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] flex flex-col items-center justify-center p-4">
          
          {/* Header & VIP Status */}
          <div className="absolute top-8 left-10">
            <h1 className="text-5xl font-black italic text-white tracking-tighter leading-none drop-shadow-lg">
              SPIN
            </h1>
            <p className="text-xl font-black text-yellow-400 italic tracking-widest ml-1">
              AND WIN
            </p>
          </div>

          <div className="absolute top-8 right-10 flex flex-col items-center group cursor-pointer">
            <div className="p-2.5 rounded-full border-2 border-yellow-500 bg-gradient-to-b from-yellow-400 to-yellow-700 shadow-[0_0_15px_rgba(234,179,8,0.4)] group-hover:scale-110 transition-transform">
              <Crown size={22} className="text-white fill-white/20" />
            </div>
            <div className="bg-red-600 text-[10px] text-white font-black px-3 py-0.5 rounded-full -mt-2 border-2 border-[#1a1a1a] z-10">
              LVL 1
            </div>
          </div>

          {/* Dotted Border / Neon Ring Wrapper */}
          <div className="relative p-4 rounded-full border-[6px] border-dotted border-gray-600/40 shadow-[inset_0_0_40px_rgba(0,0,0,0.5)]">
             {/* Pulse effect for the ring */}
             <div className="absolute inset-0 border-[6px] border-dotted border-yellow-500/20 rounded-full animate-pulse" />
             
             {/* THE WHEEL CONTAINER */}
             <div className="w-80 h-80 md:w-96 md:h-96">
                {renderGameContent()}
             </div>
          </div>

          {/* Bottom Stats & Controls */}
          <footer className="absolute bottom-8 flex items-center justify-between w-full px-10">
            <div className="bg-black/80 backdrop-blur-md px-5 py-2.5 rounded-xl border border-white/10 flex items-center gap-3">
               <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
               <span className="text-white font-black uppercase text-xs tracking-widest">
                 Spins Available: 1
               </span>
            </div>

            <div className="hidden lg:flex items-center gap-2 bg-sky-500/10 text-sky-400 px-4 py-2 rounded-lg border border-sky-500/20 font-black italic text-xs">
              <RotateCcw size={14} className="animate-spin" style={{ animationDuration: '3s' }} />
              BIG JACKPOT READY
            </div>
          </footer>
        </main>

        {/* Global Exit Button */}
        <button className="absolute top-4 right-4 p-1 hover:rotate-90 transition-transform duration-300">
          <div className="bg-white/10 hover:bg-red-500/80 rounded-full p-1.5 border border-white/10 text-white">
            <X size={18} />
          </div>
        </button>

      </div>
    </div>
  );
}
