import React, { useState, useMemo } from 'react';
import { Ruler, Info, Heart, CheckCircle, Sparkles, X, ArrowRight, ThumbsUp, HelpCircle } from 'lucide-react';
// Importing Chart components
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
// Importing our new Diagram component
import MeasurementDiagram from './MeasurementDiagram';

const BraCalculator = () => {
  // --- STATE ---
  const [underbust, setUnderbust] = useState('');
  const [bust, setBust] = useState('');
  const [unit, setUnit] = useState('inches'); // 'inches' or 'cm'
  const [result, setResult] = useState(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [infoTab, setInfoTab] = useState('band'); // 'band' or 'bust' for modal tabs
  const [selectedShape, setSelectedShape] = useState(null); // For Visual Shape Guide

  // --- DATA: BRA TYPES ---
  const braTypes = [
    {
      name: "T-Shirt Bra",
      desc: "Perfect for daily wear. Seamless cups that stay invisible under thin or tight clothing.",
      color: "bg-rose-100 text-rose-600"
    },
    {
      name: "Push-Up Bra",
      desc: "Provides lift and enhances cleavage with angled padding. Great for lower necklines.",
      color: "bg-purple-100 text-purple-600"
    },
    {
      name: "Sports Bra",
      desc: "Essential for physical activity. Compresses or encapsulates breasts to minimize bounce.",
      color: "bg-teal-100 text-teal-600"
    },
    {
      name: "Balconette",
      desc: "Offers a gentle lift with wide-set straps. Features shorter cups, ideal for wide-neck tops.",
      color: "bg-indigo-100 text-indigo-600"
    },
    {
      name: "Plunge Bra",
      desc: "Deep V-neckline cut. Perfect for low-cut tops and dresses.",
      color: "bg-pink-100 text-pink-600"
    },
    {
      name: "Wireless / Bralette",
      desc: "No wires, just comfort. Good for lounging or smaller cup sizes.",
      color: "bg-orange-100 text-orange-600"
    }
  ];

  // --- DATA: BREAST SHAPES (Visual Guide) ---
  const breastShapes = [
    {
      id: 'round',
      name: 'Round',
      desc: 'Equally full at top and bottom.',
      rec: 'You are lucky! Almost any style works, especially T-Shirt & Balconette bras.'
    },
    {
      id: 'teardrop',
      name: 'Teardrop / Bell',
      desc: 'Fuller at the bottom, less volume at the top.',
      rec: 'Try Plunge or Push-Up bras to fill the top gap and provide lift.'
    },
    {
      id: 'eastwest',
      name: 'Side Set (East-West)',
      desc: 'Nipples point outwards, with a gap in the center.',
      rec: 'T-Shirt bras or Front-Closure bras help bring tissue forward/center.'
    },
    {
      id: 'asymmetric',
      name: 'Asymmetric',
      desc: 'One breast is noticeably larger than the other.',
      rec: 'Removable padding bras are best. Remove pad from the bigger side!'
    }
  ];

  // --- DATA: FIT CHECK GUIDE ---
  const fitGuide = [
    { title: "The Band", text: "Should be snug & parallel to the ground. Only 2 fingers should fit under it." },
    { title: "The Cups", text: "No spilling over (quad-boob) and no gaping empty space inside." },
    { title: "The Gore", text: "The center part between cups should lay flat against your chest bone." },
    { title: "The Straps", text: "Should stay put without digging. They provide only 10-20% support." }
  ];


  // --- LOGIC: CALCULATE SIZE ---
  const calculateSize = () => {
    if (!underbust || !bust) return;

    let ub = parseFloat(underbust);
    let b = parseFloat(bust);

    // Validation
    if (b < ub) {
      alert("Bust measurement cannot be smaller than band measurement.");
      return;
    }

    // Convert CM to Inches
    let ubInch = unit === 'cm' ? ub / 2.54 : ub;
    let bInch = unit === 'cm' ? b / 2.54 : b;

    // 1. Band Size (Round to nearest even)
    let bandSize = Math.round(ubInch);
    if (bandSize % 2 !== 0) {
      bandSize += 1; 
    }

    // 2. Cup Size
    let diff = bInch - bandSize;
    let cupSize = '';

    if (diff < 0.5) cupSize = 'AA';
    else if (diff < 1.5) cupSize = 'A';
    else if (diff < 2.5) cupSize = 'B';
    else if (diff < 3.5) cupSize = 'C';
    else if (diff < 4.5) cupSize = 'D';
    else if (diff < 5.5) cupSize = 'DD/E';
    else if (diff < 6.5) cupSize = 'DDD/F';
    else if (diff < 7.5) cupSize = 'G';
    else if (diff < 8.5) cupSize = 'H';
    else if (diff >= 8.5) cupSize = 'I+';

    // Sister Sizes
    const sisterDownBand = bandSize - 2;
    const sisterUpBand = bandSize + 2;
    const cupLetters = ['AA','A','B','C','D','DD/E','DDD/F','G','H','I+'];
    const currentCupIndex = cupLetters.indexOf(cupSize);
    
    let sisterDownCup = currentCupIndex < cupLetters.length - 1 ? cupLetters[currentCupIndex + 1] : null;
    let sisterUpCup = currentCupIndex > 0 ? cupLetters[currentCupIndex - 1] : null;

    let sisters = [];
    if (sisterDownBand > 26 && sisterDownCup) sisters.push(`${sisterDownBand}${sisterDownCup}`);
    if (sisterUpBand < 50 && sisterUpCup) sisters.push(`${sisterUpBand}${sisterUpCup}`);

    setResult({
      band: bandSize,
      cup: cupSize,
      fullSize: `${bandSize}${cupSize}`,
      sisterSizes: sisters,
      rawUb: ubInch.toFixed(1),
      rawB: bInch.toFixed(1)
    });
  };

  const reset = () => {
    setResult(null);
    setUnderbust('');
    setBust('');
    setSelectedShape(null);
  };

  // --- CHART DATA ---
  const chartData = useMemo(() => {
    if (!result) return [];
    return [
      { name: 'Start', band: parseFloat(result.rawUb), bust: parseFloat(result.rawUb) },
      { name: 'Mid', band: parseFloat(result.rawUb), bust: parseFloat(result.rawUb) + (parseFloat(result.rawB) - parseFloat(result.rawUb)) / 2 },
      { name: 'End', band: parseFloat(result.rawUb), bust: parseFloat(result.rawB) },
    ];
  }, [result]);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 backdrop-blur-md p-3 rounded-xl border border-white/60 shadow-lg text-xs">
          <p className="text-rose-600 font-bold">Band: {payload[0].value.toFixed(1)} inches</p>
          <p className="text-purple-600 font-bold">Bust: {payload[1].value.toFixed(1)} inches</p>
          <p className="text-gray-600 mt-1 pt-1 border-t border-gray-200">Difference creates cup volume.</p>
        </div>
      );
    }
    return null;
  };


  return (
    <div className="flex items-center justify-center min-h-screen p-4 md:p-8 relative font-sans cursor-default">
      
      {/* Background Decor */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-rose-400/30 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-400/30 rounded-full blur-[100px] animate-pulse-slow"></div>

      {/* Main Container */}
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 z-10">
        
        {/* --- LEFT PANEL: Calculator --- */}
        <div className={`glass-panel p-8 flex flex-col justify-center transition-all duration-500 ease-in-out ${result ? 'md:col-span-1' : 'md:col-span-2 max-w-xl mx-auto'}`}>
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center p-3 mb-4 rounded-full bg-white/40 shadow-inner ring-1 ring-white/50">
              <Heart className="w-8 h-8 text-rose-500 fill-rose-500 animate-bounce-slow" />
            </div>
            <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-rose-600 to-purple-600 drop-shadow-sm">
              TrueFit
            </h1>
            <p className="text-gray-600 mt-2 text-sm font-medium">Discover your perfect fit & style.</p>
          </div>

          {!result ? (
            // --- INPUT FORM ---
            <div className="space-y-6 animate-fadeIn">
               <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100/50 flex items-start gap-3">
                  <HelpCircle className="w-6 h-6 text-indigo-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-indigo-800 leading-relaxed">
                    <strong>For Best Accuracy:</strong> Use a soft tape measure. Wear a non-padded bra or no bra. Breathe normally.
                  </p>
                </div>

              {/* Unit Toggle */}
              <div className="flex justify-center mb-6">
                <div className="bg-white/40 p-1.5 rounded-xl flex shadow-inner border border-white/40">
                  {['inches', 'cm'].map((u) => (
                    <button 
                      key={u}
                      onClick={() => setUnit(u)}
                      className={`px-6 py-2 rounded-lg text-sm font-bold transition-all capitalize ${unit === u ? 'bg-white shadow-md text-rose-500' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inputs */}
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button onClick={() => { setInfoTab('band'); setShowInfoModal(true); }} className="text-xs text-rose-500 font-bold hover:underline flex items-center gap-1 bg-white/50 px-3 py-1 rounded-full shadow-sm">
                    <Info size={14} /> View Measurement Guide
                  </button>
                </div>

                <div className="space-y-2 group relative">
                  <label className="text-sm font-bold text-gray-700 ml-1">1. Band (Underbust)</label>
                  <input 
                    type="number" 
                    value={underbust}
                    onChange={(e) => setUnderbust(e.target.value)}
                    placeholder={unit === 'inches' ? "e.g., 30" : "e.g., 75"}
                    className="glass-input pl-11 text-lg font-semibold"
                  />
                   <div className="absolute left-3 top-[38px] bg-rose-100 p-1 rounded-md pointer-events-none">
                    <Ruler className="w-4 h-4 text-rose-500" />
                  </div>
                </div>

                <div className="space-y-2 group relative">
                  <label className="text-sm font-bold text-gray-700 ml-1">2. Bust (Overbust)</label>
                  <input 
                    type="number" 
                    value={bust}
                    onChange={(e) => setBust(e.target.value)}
                    placeholder={unit === 'inches' ? "e.g., 34" : "e.g., 86"}
                    className="glass-input pl-11 text-lg font-semibold"
                  />
                   <div className="absolute left-3 top-[38px] bg-purple-100 p-1 rounded-md pointer-events-none">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                  </div>
                </div>
              </div>

              <button 
                onClick={calculateSize} 
                disabled={!underbust || !bust}
                className="glass-btn w-full mt-8 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Calculate My Size <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            // --- RESULT VIEW (Left Side) ---
            <div className="text-center space-y-8 animate-fadeIn">
              <div className="space-y-2">
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Your Recommended Size</h2>
                <div className="relative inline-block group cursor-default my-4">
                  <div className="absolute inset-0 bg-gradient-to-r from-rose-400 via-purple-400 to-indigo-400 blur-2xl opacity-30 rounded-full group-hover:opacity-50 transition-opacity duration-500"></div>
                  <div className="relative bg-white/70 border-[3px] border-white/60 px-12 py-10 rounded-[2.5rem] shadow-xl backdrop-blur-md">
                    <span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-purple-600 tracking-tight drop-shadow-sm">
                      {result.fullSize}
                    </span>
                  </div>
                </div>
              </div>

              {/* Breakdown */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-100/50">
                  <p className="text-[10px] text-rose-600 font-bold uppercase tracking-wider">Band Number</p>
                  <p className="text-3xl font-extrabold text-rose-800">{result.band}</p>
                  <p className="text-xs text-rose-600/70 mt-1">Underbust: {result.rawUb}"</p>
                </div>
                <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100/50">
                  <p className="text-[10px] text-purple-600 font-bold uppercase tracking-wider">Cup Letter</p>
                  <p className="text-3xl font-extrabold text-purple-800">{result.cup}</p>
                  <p className="text-xs text-purple-600/70 mt-1">Diff: ~{Math.round(result.rawB - result.rawUb)}"</p>
                </div>
              </div>
              
              <button onClick={reset} className="text-sm font-bold text-gray-500 hover:text-rose-600 transition-colors flex items-center justify-center gap-2 mx-auto py-2 px-4 rounded-full hover:bg-white/40">
                <X size={16} /> Start Over
              </button>
            </div>
          )}
        </div>

        {/* --- RIGHT PANEL: Details & Visualization --- */}
        {result && (
          <div className="glass-panel p-1 flex flex-col h-full overflow-hidden animate-slideUp delay-100 max-h-[85vh] md:max-h-full">
             <div className="h-full overflow-y-auto no-scrollbar p-6 space-y-8">
                
                {/* 1. VISUAL GRAPH (Fixed Height Issue) */}
                <div className="bg-white/40 rounded-3xl p-4 border border-white/50 shadow-inner relative overflow-hidden">
                   <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-500 fill-current" />
                    Visualizing Your Fit
                  </h3>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorBust" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#c084fc" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#c084fc" stopOpacity={0.1}/>
                          </linearGradient>
                          <linearGradient id="colorBand" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#fb7185" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#fb7185" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.5)" />
                        <XAxis dataKey="name" hide={true} />
                        <YAxis domain={['dataMin - 2', 'dataMax + 2']} hide={true} />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.5)', strokeWidth: 2 }} />
                        <Area type="monotone" dataKey="bust" stroke="#9333ea" fillOpacity={1} fill="url(#colorBust)" strokeWidth={3} />
                        <Area type="monotone" dataKey="band" stroke="#e11d48" fillOpacity={1} fill="url(#colorBand)" strokeWidth={3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="text-center mt-2">
                     <p className="text-[10px] text-gray-500 font-medium">Pink Area (Band) vs Purple Area (Bust) = Cup Size Volume</p>
                  </div>
                </div>

                {/* 2. SISTER SIZES */}
                {result.sisterSizes.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                      🔄 Sister Sizes <span className="text-[10px] font-normal opacity-70 bg-white px-2 py-0.5 rounded-full">Alternative Fits</span>
                    </h4>
                    <div className="flex gap-3">
                      {result.sisterSizes.map((size, i) => (
                        <div key={i} className="flex-1 bg-gradient-to-br from-white/70 to-indigo-50/50 py-3 rounded-2xl text-center border border-indigo-100 shadow-sm flex flex-col items-center justify-center">
                          <span className="text-lg font-black text-indigo-600">{size}</span>
                          <span className="text-[10px] text-indigo-400 font-bold uppercase">{i === 0 ? 'Tighter Band' : 'Looser Band'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* 3. VISUAL SHAPE GUIDE */}
                <div className="bg-indigo-50/40 rounded-2xl p-4 border border-indigo-100/60">
                  <h4 className="text-sm font-bold text-indigo-800 mb-3 flex items-center gap-2">
                     Identify Your Shape <span className="text-[10px] font-normal opacity-70 bg-white px-2 py-0.5 rounded-full text-indigo-600">Get better suggestions</span>
                  </h4>
                  
                  {/* Shape Selector */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                     {breastShapes.map((shape) => (
                       <button 
                         key={shape.id}
                         onClick={() => setSelectedShape(shape)}
                         className={`text-xs p-2 rounded-xl border transition-all ${selectedShape?.id === shape.id ? 'bg-indigo-500 text-white border-indigo-600 shadow-md' : 'bg-white/60 text-gray-600 border-white/50 hover:bg-white'}`}
                       >
                         {shape.name}
                       </button>
                     ))}
                  </div>

                  {/* Recommendation based on shape */}
                  {selectedShape ? (
                     <div className="bg-white/80 p-3 rounded-xl border border-indigo-200 shadow-sm animate-fadeIn">
                        <p className="text-xs font-bold text-indigo-700 mb-1">Recommendation for {selectedShape.name}:</p>
                        <p className="text-xs text-gray-600 leading-relaxed mb-2">{selectedShape.desc}</p>
                        <div className="flex items-start gap-2 bg-indigo-50 p-2 rounded-lg">
                           <Sparkles size={14} className="text-indigo-500 mt-0.5 flex-shrink-0" />
                           <p className="text-xs text-indigo-800 font-medium">{selectedShape.rec}</p>
                        </div>
                     </div>
                  ) : (
                    <p className="text-[11px] text-gray-500 text-center italic">Select a shape above to see tailored advice.</p>
                  )}
                </div>

                {/* 4. GENERAL BRA TYPES */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-gray-700 ml-1">Styles That Work For You</h4>
                  {braTypes.slice(0, 4).map((type, index) => (
                    <div key={index} className="bg-white/50 hover:bg-white/80 transition-all p-4 rounded-2xl border border-white/50 flex gap-3 items-start hover:shadow-md cursor-default">
                      <div className={`mt-0.5 p-1.5 rounded-lg ${type.color} bg-opacity-20`}>
                        <Heart size={14} className="fill-current" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-800">{type.name}</h4>
                        <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{type.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 5. FIT CHECK GUIDE */}
                <div>
                   <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2 mt-6">
                      <ThumbsUp className="w-4 h-4 text-teal-500" /> Fit Check
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {fitGuide.map((item, index) => (
                        <div key={index} className="bg-teal-50/50 p-3 rounded-xl border border-teal-100/50 flex items-start gap-3">
                           <CheckCircle size={14} className="text-teal-500 mt-0.5 flex-shrink-0" />
                           <div>
                              <p className="text-xs font-bold text-teal-800">{item.title}</p>
                              <p className="text-[11px] text-teal-700 leading-snug">{item.text}</p>
                           </div>
                        </div>
                      ))}
                    </div>
                </div>

             </div>
          </div>
        )}
      </div>

      {/* --- INFO MODAL: How to Measure --- */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn" onClick={() => setShowInfoModal(false)}>
          <div className="glass-panel max-w-md w-full relative shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="bg-white/50 p-4 border-b border-white/50 flex justify-between items-center relative">
               <h3 className="text-lg font-extrabold text-gray-800 flex items-center gap-2">
                <Ruler className="w-5 h-5 text-rose-500" /> Measurement Guide
              </h3>
              <button onClick={() => setShowInfoModal(false)} className="p-1 rounded-full hover:bg-black/5 transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="flex p-2 bg-white/30 gap-2">
                <button onClick={() => setInfoTab('band')} className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${infoTab === 'band' ? 'bg-rose-100 text-rose-700 shadow-sm' : 'text-gray-500 hover:bg-white/40'}`}>1. Band (Underbust)</button>
                <button onClick={() => setInfoTab('bust')} className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${infoTab === 'bust' ? 'bg-purple-100 text-purple-700 shadow-sm' : 'text-gray-500 hover:bg-white/40'}`}>2. Bust (Overbust)</button>
            </div>
            <div className="p-6">
               <MeasurementDiagram type={infoTab} />
               <div className="mt-4 p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-xs text-indigo-800">
                  <span className="font-bold">Tip:</span> {infoTab === 'band' ? 'Exhale and pull tight for support.' : 'Keep tape loose and straight for accuracy.'}
               </div>
            </div>
            <div className="p-4 bg-white/50 border-t border-white/50">
               <button onClick={() => setShowInfoModal(false)} className="w-full glass-btn py-3 text-sm font-bold">
                 Got it!
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Animation Styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.98); filter: blur(2px); }
          to { opacity: 1; transform: scale(1); filter: blur(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
        .animate-slideUp { animation: slideUp 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
        .animate-bounce-slow { animation: bounce 4s infinite ease-in-out; }
        .animate-pulse-slow { animation: pulse 6s infinite cubic-bezier(0.4, 0, 0.6, 1); }
      `}</style>
    </div>
  );
};

export default BraCalculator;