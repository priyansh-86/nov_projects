import React from 'react';

const MeasurementDiagram = ({ type }) => {
  const isBand = type === 'band';
  
  return (
    <div className="w-full h-64 relative flex justify-center items-center my-4 bg-white/30 rounded-2xl border border-white/40 p-2">
       {/* Abstract Female Torso Outline SVG */}
      <svg width="200" height="220" viewBox="0 0 200 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-80 drop-shadow-sm">
        <path d="M50 180C50 180 60 210 100 210C140 210 150 180 150 180" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/>
        <path d="M50 180C40 150 30 120 35 90C40 60 60 40 60 40" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/>
        <path d="M150 180C160 150 170 120 165 90C160 60 140 40 140 40" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/>
        <path d="M60 40C75 55 125 55 140 40" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/>
        {/* Breasts outline */}
        <path d="M40 110 C 40 150, 95 150, 100 130 C 105 150, 160 150, 160 110" stroke="#cbd5e1" strokeWidth="2" fill="rgba(255,255,255,0.3)"/>
      </svg>

      {/* The Measurement Tape Indicators */}
      {isBand ? (
        // Band Indicator (Underbust) - Red Line
        <>
          <div className="absolute top-[145px] w-[140px] h-[8px] bg-rose-400/80 rounded-full blur-[2px] animate-pulse"></div>
          <div className="absolute top-[148px] w-[150px] border-t-2 border-dashed border-rose-600 flex justify-between items-center px-2">
            <span className="text-[10px] text-rose-700 font-bold bg-white/80 px-1 rounded">Band Line</span>
          </div>
          <div className="absolute top-[160px] text-xs text-rose-700 font-semibold">Snug & straight across back</div>
        </>
      ) : (
        // Bust Indicator (Overbust) - Purple Line
        <>
           <div className="absolute top-[115px] w-[150px] h-[10px] bg-purple-400/80 rounded-full blur-[2px] animate-pulse"></div>
           <div className="absolute top-[118px] w-[160px] border-t-2 border-dashed border-purple-600 flex justify-center">
             <span className="text-[10px] text-purple-700 font-bold bg-white/80 px-1 rounded">Fullest Part</span>
           </div>
           <div className="absolute top-[95px] text-xs text-purple-700 font-semibold">Loose fit, straight tape</div>
        </>
      )}
    </div>
  );
};

export default MeasurementDiagram;