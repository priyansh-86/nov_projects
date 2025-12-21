import React, { useState, useMemo } from 'react';
import { Ruler, Info, Heart, CheckCircle, Sparkles, X, ArrowRight, ThumbsUp, HelpCircle, Activity, Eye } from 'lucide-react';
// Importing Chart components
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
// Importing our new Diagram component
import MeasurementDiagram from './MeasurementDiagram';

// --- SUB-COMPONENT: Info Button (Tooltip) ---
// Chote 'i' button ke liye component jo details dikhata hai
const InfoButton = ({ title, text }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="relative inline-flex items-center ml-2 z-20">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="text-gray-400 hover:text-rose-500 transition-colors focus:outline-none"
      >
        <Info size={14} />
      </button>
      
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-48 bg-slate-800 text-white text-[11px] p-3 rounded-xl shadow-xl z-30 animate-fadeIn">
            <strong className="block mb-1 text-rose-300">{title}</strong>
            {text}
            <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
          </div>
        </>
      )}
    </div>
  );
};

const BraCalculator = () => {
  // --- STATE VARIABLES ---
  const [underbust, setUnderbust] = useState('');
  const [bust, setBust] = useState('');
  const [unit, setUnit] = useState('inches');
  const [result, setResult] = useState(null);
  
  // Modals visibility state
  const [showInfoModal, setShowInfoModal] = useState(false); 
  const [showShapeHelp, setShowShapeHelp] = useState(false); 
  
  // Tabs & Selections
  const [infoTab, setInfoTab] = useState('band');
  const [selectedShape, setSelectedShape] = useState(null);
  const [visualMode, setVisualMode] = useState('graph'); // 'graph' or 'diagram'

  // --- DATA 1: BRA TYPES (Full List & Expanded) ---
  const braTypes = [
    { 
      name: "T-Shirt Bra", 
      desc: "Seamless & smooth. Best for tight clothes.", 
      color: "bg-rose-100 text-rose-600" 
    },
    { 
      name: "Push-Up Bra", 
      desc: "Lifts & creates cleavage. Good for low cuts.", 
      color: "bg-purple-100 text-purple-600" 
    },
    { 
      name: "Sports Bra", 
      desc: "Minimizes bounce. Essential for workouts.", 
      color: "bg-teal-100 text-teal-600" 
    },
    { 
      name: "Balconette", 
      desc: "Lift from bottom, wide straps. Sexy look.", 
      color: "bg-indigo-100 text-indigo-600" 
    },
    { 
      name: "Plunge Bra", 
      desc: "Deep V-cut. Best for low necklines.", 
      color: "bg-pink-100 text-pink-600" 
    },
    { 
      name: "Wireless / Bralette", 
      desc: "Maximum comfort, no digging wires. Good for lounging.", 
      color: "bg-orange-100 text-orange-600" 
    }
  ];

  // --- DATA 2: BREAST SHAPES (Expanded) ---
  const breastShapes = [
    { 
      id: 'round', 
      name: 'Round', 
      desc: 'Equally full at top and bottom.', 
      rec: 'Lucky you! Most styles fit, especially T-Shirt & Balconette.' 
    },
    { 
      id: 'teardrop', 
      name: 'Teardrop', 
      desc: 'Fuller at bottom, slimmer at top.', 
      rec: 'Plunge & Push-Up bras help fill the top gap.' 
    },
    { 
      id: 'eastwest', 
      name: 'Side Set', 
      desc: 'Nipples point outwards, gap in center.', 
      rec: 'Side-Support or Front-Closure bras pull tissue in.' 
    },
    { 
      id: 'asymmetric', 
      name: 'Asymmetric', 
      desc: 'One side is larger than the other.', 
      rec: 'Use bras with removable pads. Remove pad from the bigger side.' 
    }
  ];

  // --- DATA 3: FIT CHECK GUIDE (Expanded) ---
  const fitGuide = [
    { 
      title: "The Band", 
      text: "Should be snug & parallel to the ground. Only 2 fingers should fit under it." 
    },
    { 
      title: "The Cups", 
      text: "No spilling over (quad-boob) and no gaping empty space inside." 
    },
    { 
      title: "The Gore", 
      text: "The center part between cups should lay flat against your chest bone." 
    },
    { 
      title: "The Straps", 
      text: "Should stay put without digging. They provide only 10-20% support." 
    }
  ];

  // --- LOGIC: CALCULATE SIZE ---
  const calculateSize = () => {
    if (!underbust || !bust) return;
    let ub = parseFloat(underbust);
    let b = parseFloat(bust);

    if (b < ub) { alert("Bust cannot be smaller than band."); return; }

    let ubInch = unit === 'cm' ? ub / 2.54 : ub;
    let bInch = unit === 'cm' ? b / 2.54 : b;

    // 1. Band Calculation (Round to even)
    let bandSize = Math.round(ubInch);
    if (bandSize % 2 !== 0) bandSize += 1; 

    // 2. Cup Calculation
    let diff = bInch - bandSize;
    let cupSize = '';
    // Scale for Side Profile Projection (Depth)
    let projectionScale = 1; 

    if (diff < 0.5) { cupSize = 'AA'; projectionScale = 0.5; }
    else if (diff < 1.5) { cupSize = 'A'; projectionScale = 1.0; }
    else if (diff < 2.5) { cupSize = 'B'; projectionScale = 1.5; }
    else if (diff < 3.5) { cupSize = 'C'; projectionScale = 2.0; }
    else if (diff < 4.5) { cupSize = 'D'; projectionScale = 2.5; }
    else if (diff < 5.5) { cupSize = 'DD/E'; projectionScale = 3.0; }
    else if (diff < 6.5) { cupSize = 'DDD/F'; projectionScale = 3.5; }
    else if (diff < 7.5) { cupSize = 'G'; projectionScale = 4.0; }
    else if (diff < 8.5) { cupSize = 'H'; projectionScale = 4.5; }
    else { cupSize = 'I+'; projectionScale = 5.0; }

    // 3. Sister Sizes Calculation
    const sisterDownBand = bandSize - 2;
    const sisterUpBand = bandSize + 2;
    const cupLetters = ['AA','A','B','C','D','DD/E','DDD/F','G','H','I+'];
    const idx = cupLetters.indexOf(cupSize);
    
    let sisters = [];
    if (sisterDownBand > 26 && idx < cupLetters.length - 1) sisters.push(`${sisterDownBand}${cupLetters[idx + 1]}`);
    if (sisterUpBand < 50 && idx > 0) sisters.push(`${sisterUpBand}${cupLetters[idx - 1]}`);

    setResult({
      band: bandSize,
      cup: cupSize,
      fullSize: `${bandSize}${cupSize}`,
      sisterSizes: sisters,
      rawUb: ubInch.toFixed(1),
      rawB: bInch.toFixed(1),
      projectionScale: projectionScale // Used for Side Profile SVG
    });
  };

  const reset = () => {
    setResult(null);
    setUnderbust('');
    setBust('');
    setSelectedShape(null);
  };

  // --- CHART DATA GENERATION ---
  const chartData = useMemo(() => {
    if (!result) return [];
    return [
      { name: 'Start', band: parseFloat(result.rawUb), bust: parseFloat(result.rawUb) },
      { name: 'Mid', band: parseFloat(result.rawUb), bust: parseFloat(result.rawUb) + (parseFloat(result.rawB) - parseFloat(result.rawUb)) / 2 },
      { name: 'End', band: parseFloat(result.rawUb), bust: parseFloat(result.rawB) },
    ];
  }, [result]);

  return (
    <div className="flex items-center justify-center min-h-screen p-4 md:p-8 relative font-sans cursor-default select-none">
      
      {/* Background Decor */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-rose-400/30 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-400/30 rounded-full blur-[100px] animate-pulse-slow"></div>

      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 z-10">
        
        {/* ================= LEFT PANEL (Calculator) ================= */}
        <div className={`glass-panel p-8 flex flex-col justify-center transition-all duration-500 ease-in-out ${result ? 'md:col-span-1' : 'md:col-span-2 max-w-xl mx-auto'}`}>
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center p-3 mb-4 rounded-full bg-white/40 shadow-inner ring-1 ring-white/50">
              <Heart className="w-8 h-8 text-rose-500 fill-rose-500 animate-bounce-slow" />
            </div>
            <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-rose-600 to-purple-600">TrueFit</h1>
            <p className="text-gray-600 mt-2 text-sm font-medium">Science of Comfort.</p>
          </div>

          {!result ? (
            <div className="space-y-6 animate-fadeIn">
              {/* Unit Switcher */}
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

              {/* Input Fields */}
              <div className="space-y-4">
                 <div className="flex justify-end">
                  <button 
                    onClick={() => { setInfoTab('band'); setShowInfoModal(true); }} 
                    className="text-xs text-rose-500 font-bold hover:underline flex items-center gap-1 bg-white/50 px-3 py-1 rounded-full shadow-sm"
                  >
                    <Info size={14} /> Measurement Guide
                  </button>
                </div>

                <div className="space-y-2 relative">
                  <div className="flex items-center">
                    <label className="text-sm font-bold text-gray-700 ml-1">1. Band (Underbust)</label>
                    <InfoButton title="Band Size" text="The numeric part (e.g., 32, 34). Determined by your ribcage measurement." />
                  </div>
                  <input 
                    type="number" 
                    value={underbust} 
                    onChange={(e) => setUnderbust(e.target.value)} 
                    placeholder={unit === 'inches' ? "30" : "75"} 
                    className="glass-input pl-11 text-lg font-semibold" 
                  />
                  <Ruler className="absolute left-3 top-[38px] w-4 h-4 text-rose-500 pointer-events-none" />
                </div>

                <div className="space-y-2 relative">
                  <div className="flex items-center">
                    <label className="text-sm font-bold text-gray-700 ml-1">2. Bust (Overbust)</label>
                     <InfoButton title="Cup Size" text="The letter part (e.g., B, C). Determined by the difference between bust and band." />
                  </div>
                  <input 
                    type="number" 
                    value={bust} 
                    onChange={(e) => setBust(e.target.value)} 
                    placeholder={unit === 'inches' ? "34" : "86"} 
                    className="glass-input pl-11 text-lg font-semibold" 
                  />
                  <Sparkles className="absolute left-3 top-[38px] w-4 h-4 text-purple-500 pointer-events-none" />
                </div>
              </div>

              <button 
                onClick={calculateSize} 
                disabled={!underbust || !bust} 
                className="glass-btn w-full mt-8 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                Calculate <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            // Result View
            <div className="text-center space-y-8 animate-fadeIn">
              <div className="space-y-2">
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Your Size</h2>
                <div className="relative inline-block my-4">
                  <div className="absolute inset-0 bg-gradient-to-r from-rose-400 to-purple-400 blur-2xl opacity-40 rounded-full"></div>
                  <div className="relative bg-white/70 border-2 border-white/60 px-10 py-8 rounded-[2rem] shadow-xl backdrop-blur-md">
                    <span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-purple-600 tracking-tight">{result.fullSize}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-100/50">
                  <p className="text-[10px] text-rose-600 font-bold uppercase">Band</p>
                  <p className="text-3xl font-extrabold text-rose-800">{result.band}</p>
                </div>
                <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100/50">
                   <div className="flex justify-center items-center gap-1">
                      <p className="text-[10px] text-purple-600 font-bold uppercase">Cup</p>
                      <InfoButton title="Cup Volume" text={`A '${result.cup}' cup means your bust is approx ${Math.round(result.rawB - result.rawUb)} inches larger than your ribcage.`} />
                   </div>
                  <p className="text-3xl font-extrabold text-purple-800">{result.cup}</p>
                </div>
              </div>
              <button 
                onClick={reset} 
                className="text-sm font-bold text-gray-500 hover:text-rose-600 flex items-center justify-center gap-2 mx-auto"
              >
                <X size={16} /> Start Over
              </button>
            </div>
          )}
        </div>

        {/* ================= RIGHT PANEL (Details) ================= */}
        {result && (
          <div className="glass-panel p-1 flex flex-col h-full overflow-hidden animate-slideUp delay-100 max-h-[85vh] md:max-h-full">
             <div className="h-full overflow-y-auto no-scrollbar p-6 space-y-8">
                
                {/* --- 1. TOGGLEABLE VISUALIZER --- */}
                <div className="bg-white/40 rounded-3xl p-4 border border-white/50 shadow-inner relative overflow-hidden">
                   <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        {visualMode === 'graph' ? <Activity size={16} className="text-purple-500" /> : <Eye size={16} className="text-purple-500" />}
                        {visualMode === 'graph' ? 'Fit Graph' : 'Side Profile View'}
                      </h3>
                      {/* Toggle Switch */}
                      <div className="bg-white/50 p-1 rounded-lg flex border border-white/60">
                         <button 
                           onClick={() => setVisualMode('graph')} 
                           className={`p-1.5 rounded-md transition-all ${visualMode === 'graph' ? 'bg-purple-100 text-purple-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                         >
                           <Activity size={14}/>
                         </button>
                         <button 
                           onClick={() => setVisualMode('diagram')} 
                           className={`p-1.5 rounded-md transition-all ${visualMode === 'diagram' ? 'bg-purple-100 text-purple-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                         >
                           <Eye size={14}/>
                         </button>
                      </div>
                   </div>

                   {/* MODE 1: GRAPH */}
                   {visualMode === 'graph' ? (
                     <div className="h-56 w-full animate-fadeIn">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorBust" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#c084fc" stopOpacity={0.8}/><stop offset="95%" stopColor="#c084fc" stopOpacity={0.1}/></linearGradient>
                              <linearGradient id="colorBand" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#fb7185" stopOpacity={0.8}/><stop offset="95%" stopColor="#fb7185" stopOpacity={0.1}/></linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.5)" />
                            <XAxis dataKey="name" hide={true} />
                            <YAxis domain={['dataMin - 2', 'dataMax + 2']} hide={true} />
                            <Tooltip contentStyle={{backgroundColor: '#fff', borderRadius: '12px'}} />
                            <Area type="monotone" dataKey="bust" stroke="#9333ea" fillOpacity={1} fill="url(#colorBust)" strokeWidth={3} />
                            <Area type="monotone" dataKey="band" stroke="#e11d48" fillOpacity={1} fill="url(#colorBand)" strokeWidth={3} />
                          </AreaChart>
                        </ResponsiveContainer>
                        <p className="text-[10px] text-gray-500 text-center mt-2">Graph represents the volume gap between Band and Bust.</p>
                     </div>
                   ) : (
                     /* MODE 2: NEW SIDE PROFILE DIAGRAM */
                     <div className="h-56 w-full flex flex-col items-center justify-center animate-fadeIn relative bg-white/30 rounded-2xl">
                        <svg viewBox="0 0 200 160" className="w-full h-full max-w-[250px] drop-shadow-sm">
                           <defs>
                              <linearGradient id="breastGrad" x1="0" y1="0" x2="1" y2="0">
                                 <stop offset="0%" stopColor="#ffe4e6" />
                                 <stop offset="100%" stopColor="#fda4af" />
                              </linearGradient>
                           </defs>
                           {/* Chest Wall Line */}
                           <line x1="40" y1="20" x2="40" y2="140" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 5" />
                           <text x="10" y="85" fontSize="8" fill="#64748b" transform="rotate(-90 10,85)" fontWeight="bold">CHEST WALL</text>

                           {/* Breast Curve (Dynamic based on projectionScale) */}
                           {/* M startX startY Q controlX controlY endX endY */}
                           {/* The Control X (40 + scale) determines how far it sticks out */}
                           <path 
                             d={`M40 40 Q ${40 + (result.projectionScale * 25)} 80 40 120`} 
                             fill="url(#breastGrad)" 
                             stroke="#be185d" 
                             strokeWidth="2"
                           />
                           
                           {/* Projection Measurement Line */}
                           <line x1="40" y1="80" x2={40 + (result.projectionScale * 12.5)} y2="80" stroke="#701a75" strokeWidth="1" />
                           <circle cx={40 + (result.projectionScale * 12.5)} cy="80" r="2" fill="#701a75" />
                           <text x={50 + (result.projectionScale * 12.5)} y="82" fontSize="10" fill="#701a75" fontWeight="bold">Depth</text>
                        </svg>
                        <div className="absolute bottom-2 text-center">
                           <p className="text-xs font-bold text-purple-800">Side Profile View</p>
                           <p className="text-[10px] text-gray-600">Shows how much cup projects from chest</p>
                        </div>
                     </div>
                   )}
                </div>

                {/* --- 2. SISTER SIZES --- */}
                {result.sisterSizes.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                      🔄 Sister Sizes <InfoButton title="Sister Sizes" text="If the cup fits but the band is too tight/loose, try these sizes. They hold the SAME volume of breast tissue." />
                    </h4>
                    <div className="flex gap-3">
                      {result.sisterSizes.map((size, i) => (
                        <div key={i} className="flex-1 bg-gradient-to-br from-white/70 to-indigo-50/50 py-3 rounded-2xl text-center border border-indigo-100 shadow-sm">
                          <span className="text-lg font-black text-indigo-600">{size}</span>
                          <span className="text-[10px] text-indigo-400 font-bold uppercase">{i === 0 ? 'Tighter Band' : 'Looser Band'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* --- 3. SHAPE GUIDE --- */}
                <div className="bg-indigo-50/40 rounded-2xl p-4 border border-indigo-100/60">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-sm font-bold text-indigo-800 flex items-center gap-2">
                      Identify Your Shape
                    </h4>
                    <button 
                      onClick={() => setShowShapeHelp(true)} 
                      className="text-[10px] font-bold text-indigo-500 bg-white px-2 py-1 rounded-full hover:bg-indigo-100 border border-indigo-200 flex items-center gap-1"
                    >
                      <HelpCircle size={10} /> How to know?
                    </button>
                  </div>
                  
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

                  {selectedShape ? (
                     <div className="bg-white/80 p-3 rounded-xl border border-indigo-200 shadow-sm animate-fadeIn">
                        <p className="text-xs font-bold text-indigo-700 mb-1">Recommendation:</p>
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

                {/* --- 4. STYLES (Full List - Mapped) --- */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-gray-700 ml-1">Styles For You</h4>
                  {braTypes.map((type, index) => (
                    <div key={index} className="bg-white/50 hover:bg-white/80 transition-all p-4 rounded-2xl border border-white/50 flex gap-3 items-start hover:shadow-md cursor-default">
                      <div className={`mt-0.5 p-1.5 rounded-lg ${type.color} bg-opacity-20`}><Heart size={14} className="fill-current" /></div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-800">{type.name}</h4>
                        <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{type.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* --- 5. FIT CHECK GUIDE (Full List - Mapped) --- */}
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

      {/* ================= MODALS ================= */}

      {/* 1. INFO MODAL (Measurements) */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn" onClick={() => setShowInfoModal(false)}>
          <div className="glass-panel max-w-md w-full relative shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="bg-white/50 p-4 border-b border-white/50 flex justify-between items-center"><h3 className="text-lg font-extrabold text-gray-800 flex items-center gap-2"><Ruler className="w-5 h-5 text-rose-500" /> Measurement Guide</h3><button onClick={() => setShowInfoModal(false)}><X size={20} className="text-gray-500" /></button></div>
            <div className="flex p-2 bg-white/30 gap-2">
                <button onClick={() => setInfoTab('band')} className={`flex-1 py-2 text-xs font-bold uppercase rounded-xl ${infoTab === 'band' ? 'bg-rose-100 text-rose-700' : 'text-gray-500'}`}>1. Band</button>
                <button onClick={() => setInfoTab('bust')} className={`flex-1 py-2 text-xs font-bold uppercase rounded-xl ${infoTab === 'bust' ? 'bg-purple-100 text-purple-700' : 'text-gray-500'}`}>2. Bust</button>
            </div>
            <div className="p-6"><MeasurementDiagram type={infoTab} /></div>
          </div>
        </div>
      )}

      {/* 2. SHAPE HELP MODAL (Content Expanded) */}
      {showShapeHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fadeIn" onClick={() => setShowShapeHelp(false)}>
           <div className="glass-panel max-w-sm w-full relative shadow-2xl overflow-hidden p-6" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-bold text-indigo-800">How to identify shape?</h3>
                 <button onClick={() => setShowShapeHelp(false)}><X size={20} className="text-gray-500" /></button>
              </div>
              <div className="space-y-4 overflow-y-auto max-h-[60vh] pr-2 no-scrollbar">
                 <div className="bg-white/50 p-3 rounded-xl">
                    <strong className="text-sm text-gray-800 block">Round</strong>
                    <p className="text-xs text-gray-600">Full equally at the top and bottom. Looks circular.</p>
                 </div>
                 <div className="bg-white/50 p-3 rounded-xl">
                    <strong className="text-sm text-gray-800 block">Teardrop / Bell</strong>
                    <p className="text-xs text-gray-600">Narrow at the top, fuller and heavier at the bottom.</p>
                 </div>
                 <div className="bg-white/50 p-3 rounded-xl">
                    <strong className="text-sm text-gray-800 block">Side Set (East-West)</strong>
                    <p className="text-xs text-gray-600">Wide gap between breasts. Nipples point outwards.</p>
                 </div>
                 <div className="bg-white/50 p-3 rounded-xl">
                    <strong className="text-sm text-gray-800 block">Asymmetric</strong>
                    <p className="text-xs text-gray-600">One breast is noticeably larger or sits lower than the other.</p>
                 </div>
              </div>
              <button onClick={() => setShowShapeHelp(false)} className="w-full glass-btn mt-4 py-2 text-sm">Close</button>
           </div>
        </div>
      )}

      {/* Styles for Animations */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .animate-slideUp { animation: slideUp 0.5s ease-out forwards; }
        .animate-bounce-slow { animation: bounce 3s infinite; }
        .animate-pulse-slow { animation: pulse 5s infinite; }
      `}</style>
    </div>
  );
};

export default BraCalculator;