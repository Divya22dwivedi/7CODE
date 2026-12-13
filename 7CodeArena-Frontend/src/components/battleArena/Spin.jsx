import React, { useState, useRef } from 'react';
import { Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

const PRIZES = [
  { label: '100,000', color: '#b91c1c', weight: 1 },
  { label: '1,000', color: '#7e22ce', weight: 5 },
  { label: 'Rare Box', color: '#4d7c0f', weight: 10 },
  { label: '250', color: '#0369a1', weight: 15 },
  { label: 'Scratcher', color: '#eab308', weight: 20 },
  { label: 'Epic Box', color: '#be185d', weight: 8 },
  { label: '75', color: '#0e7490', weight: 25 },
  { label: '5,000', color: '#b91c1c', weight: 5 },
  { label: 'Coins', color: '#15803d', weight: 30 },
  { label: '150', color: '#a16207', weight: 20 },
  { label: '25,000', color: '#db2777', weight: 2 },
  { label: '100', color: '#0369a1', weight: 25 },
  { label: '500', color: '#15803d', weight: 15 },
  { label: '50', color: '#0369a1', weight: 30 },
];

export default function Spin({ spinsLeft, setSpinsLeft }) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);

  const numSegments = PRIZES.length;
  const anglePerSegment = 360 / numSegments;

  const getWeightedPrizeIndex = () => {
    const totalWeight = PRIZES.reduce((acc, p) => acc + p.weight, 0);
    let random = Math.random() * totalWeight;
    for (let i = 0; i < PRIZES.length; i++) {
      if (random < PRIZES[i].weight) return i;
      random -= PRIZES[i].weight;
    }
    return 0;
  };

  const spinWheel = () => {
    if (isSpinning || spinsLeft <= 0) return;

    setIsSpinning(true);
    setWinner(null);
    setSpinsLeft(prev => prev - 1);

    const prizeIndex = getWeightedPrizeIndex();
    const extraSpins = 360 * 8; 
    const prizeAngle = (360 - (prizeIndex * anglePerSegment)) - (anglePerSegment / 2);
    const newRotation = rotation + extraSpins + (prizeAngle - (rotation % 360));

    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const wonPrize = PRIZES[prizeIndex];
      setWinner(wonPrize);
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: [wonPrize.color, '#FFFFFF', '#FFD700']
      });
    }, 5000);
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Pointer */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-50 drop-shadow-xl">
        <div className="w-8 h-10 bg-gradient-to-b from-white to-gray-300 shadow-lg" 
             style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }} />
      </div>

      {/* SVG Wheel */}
      <svg
        className="w-full h-full transition-transform cubic-bezier(0.15, 0, 0.15, 1)"
        style={{ 
          transform: `rotate(${rotation}deg)`,
          transitionDuration: '5000ms'
        }}
        viewBox="0 0 100 100"
      >
        {PRIZES.map((prize, i) => {
          const startAngle = i * anglePerSegment;
          const endAngle = (i + 1) * anglePerSegment;
          const x1 = 50 + 50 * Math.cos((Math.PI * (startAngle - 90)) / 180);
          const y1 = 50 + 50 * Math.sin((Math.PI * (startAngle - 90)) / 180);
          const x2 = 50 + 50 * Math.cos((Math.PI * (endAngle - 90)) / 180);
          const y2 = 50 + 50 * Math.sin((Math.PI * (endAngle - 90)) / 180);

          return (
            <g key={i}>
              <path
                d={`M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`}
                fill={prize.color}
                className="stroke-black/20"
                strokeWidth="0.2"
              />
              <text
                x="50" y="12"
                fill="white"
                fontSize="2.8"
                fontWeight="900"
                textAnchor="middle"
                transform={`rotate(${startAngle + anglePerSegment / 2}, 50, 50)`}
                className="select-none uppercase tracking-tighter"
              >
                {prize.label}
              </text>
            </g>
          );
        })}
        <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
      </svg>

      {/* Center Button */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
        <button
          onClick={spinWheel}
          disabled={isSpinning || spinsLeft <= 0}
          className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-700 border-4 border-slate-600 shadow-2xl flex flex-col items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:grayscale"
        >
          <span className="text-yellow-500 font-black text-xl italic tracking-tighter">SPIN</span>
        </button>
      </div>

      {/* Win Announcement */}
      {winner && !isSpinning && (
        <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 animate-bounce z-50">
          <div className="bg-gradient-to-r from-yellow-600 to-orange-600 px-6 py-3 rounded-full shadow-2xl border-2 border-white flex items-center gap-2 whitespace-nowrap">
            <Trophy className="text-white w-5 h-5" />
            <span className="text-white font-black uppercase text-sm">Won {winner.label}!</span>
          </div>
        </div>
      )}
    </div>
  );
}