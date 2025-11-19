import React from 'react';
import { SelectedChemical, SimulationState, DangerLevel } from '../types';
import { Beaker as BeakerIcon, RefreshCw, Zap, Eye, Scale } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface BeakerProps {
  selectedChemicals: SelectedChemical[];
  simulationState: SimulationState;
  onRemove: (id: string) => void;
  onMix: () => void;
  onShowResult: () => void;
  onUpdateAmount: (id: string, amount: number) => void;
  isResultRevealed: boolean;
  lang: 'en' | 'ar';
}

export const Beaker: React.FC<BeakerProps> = ({ 
  selectedChemicals, 
  simulationState, 
  onRemove, 
  onMix,
  onShowResult,
  onUpdateAmount,
  isResultRevealed,
  lang
}) => {
  const isMixing = simulationState.status === 'mixing';
  const isAnalyzing = simulationState.status === 'analyzing';
  const isComplete = simulationState.status === 'complete';
  const hasResult = !!simulationState.result;
  const t = TRANSLATIONS[lang];

  // Dynamic background based on reaction danger
  let glowColor = 'shadow-cyan-500/20';
  let fluidColor = 'bg-cyan-500/10';
  
  if (hasResult) {
    switch (simulationState.result?.dangerLevel) {
      case DangerLevel.SAFE:
        glowColor = 'shadow-green-500/50';
        fluidColor = 'bg-green-500/20';
        break;
      case DangerLevel.MODERATE:
        glowColor = 'shadow-yellow-500/50';
        fluidColor = 'bg-yellow-500/20';
        break;
      case DangerLevel.DANGEROUS:
        glowColor = 'shadow-orange-600/50';
        fluidColor = 'bg-orange-600/30';
        break;
      case DangerLevel.EXTREME:
        glowColor = 'shadow-red-600/80';
        fluidColor = 'bg-red-600/40';
        break;
    }
  }

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full min-h-[400px] md:min-h-[500px] bg-lab-panel/50 rounded-3xl border border-slate-700 p-4 md:p-8 backdrop-blur-sm overflow-hidden">
      
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

      {/* Beaker Container */}
      <div className={`relative w-48 h-64 md:w-64 md:h-80 border-4 border-slate-400/30 border-t-0 rounded-b-[3rem] md:rounded-b-[4rem] rounded-t-sm backdrop-blur-md transition-all duration-1000 ${glowColor} shadow-2xl`}>
        
        {/* Glass Reflection */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent rounded-b-[2.8rem] md:rounded-b-[3.5rem] pointer-events-none z-20"></div>
        
        {/* Fluid Level */}
        <div className={`absolute bottom-0 left-0 w-full transition-all duration-700 ease-in-out rounded-b-[2.8rem] md:rounded-b-[3.5rem] z-10
          ${selectedChemicals.length === 0 ? 'h-0' : selectedChemicals.length === 1 ? 'h-1/3' : 'h-2/3'}
          ${fluidColor}
          ${isMixing ? 'animate-pulse' : ''}
        `}>
           {/* Bubbles Animation if mixing or dangerous */}
           {(isMixing || (hasResult && simulationState.result?.dangerLevel !== DangerLevel.SAFE)) && (
             <div className="absolute inset-0 overflow-hidden rounded-b-[2.8rem] md:rounded-b-[3.5rem]">
                <div className="absolute bottom-0 left-1/4 w-3 h-3 md:w-4 md:h-4 bg-white/30 rounded-full animate-bubble"></div>
                <div className="absolute bottom-0 left-1/2 w-4 h-4 md:w-6 md:h-6 bg-white/20 rounded-full animate-bubble [animation-delay:0.5s]"></div>
                <div className="absolute bottom-0 left-3/4 w-2 h-2 md:w-3 md:h-3 bg-white/40 rounded-full animate-bubble [animation-delay:1s]"></div>
             </div>
           )}
        </div>

        {/* Contents Label & Inputs */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col gap-2 md:gap-3 items-center w-full px-2">
            {selectedChemicals.length === 0 && (
                <span className="text-slate-500 text-xs md:text-sm font-mono text-center">{t.chamberEmpty}</span>
            )}
            
            {selectedChemicals.map((chem, idx) => {
                // @ts-ignore
                const name = t.chemicals[chem.id]?.name || chem.name;
                const unitLabel = chem.unit === 'g' ? t.grams : t.ml;
                
                return (
                  <div key={chem.id + idx} className="bg-slate-900/80 border border-slate-600 p-1.5 md:p-2 rounded-lg flex flex-col items-center gap-1 text-xs text-slate-200 shadow-lg backdrop-blur w-36 md:w-48 animate-[fadeIn_0.3s_ease-out]">
                      <div className="flex w-full justify-between items-center border-b border-white/10 pb-1 mb-1">
                          <span className="font-bold text-lab-accent">{chem.formula}</span>
                          {!isMixing && !isComplete && (
                              <button onClick={() => onRemove(chem.id)} className="hover:text-red-400 font-bold px-1">×</button>
                          )}
                      </div>
                      <div className="text-center truncate w-full mb-1" title={name}>{name}</div>
                      
                      {/* Quantity Input */}
                      {!isComplete && !isMixing ? (
                        <div className="flex items-center gap-1 bg-black/40 rounded px-2 py-0.5 w-full">
                            <Scale size={10} className="text-slate-400" />
                            <input 
                                type="number" 
                                min="1"
                                max="1000"
                                value={chem.amount}
                                onChange={(e) => onUpdateAmount(chem.id, Number(e.target.value))}
                                className="bg-transparent text-white text-center w-full outline-none font-mono text-[10px] appearance-none"
                            />
                            <span className="text-slate-400 text-[10px]">{unitLabel}</span>
                        </div>
                      ) : (
                        <div className="font-mono text-[10px] text-slate-400">
                            {chem.amount} {unitLabel}
                        </div>
                      )}
                  </div>
                );
            })}

            {isMixing && (
               <div className="flex items-center gap-2 text-lab-accent font-mono text-sm bg-slate-900/90 px-3 py-1 rounded border border-lab-accent/30">
                   <RefreshCw className="animate-spin" size={14} /> {t.mixing}
               </div>
            )}
            
            {isAnalyzing && (
               <div className="flex items-center gap-2 text-purple-400 font-mono text-sm bg-slate-900/90 px-3 py-1 rounded border border-purple-500/30">
                   <Zap className="animate-pulse" size={14} /> {t.analyzing}
               </div>
            )}
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 md:bottom-8 flex gap-4 z-40 w-full justify-center px-4">
          {!isComplete ? (
              <button 
                onClick={onMix}
                disabled={selectedChemicals.length !== 2 || isMixing || isAnalyzing}
                className={`
                    flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-lg font-bold text-xs md:text-sm uppercase tracking-wider transition-all
                    ${selectedChemicals.length === 2 && !isMixing && !isAnalyzing
                        ? 'bg-lab-accent hover:bg-sky-400 text-lab-dark shadow-lg shadow-sky-500/30 translate-y-0' 
                        : 'bg-slate-700 text-slate-500 cursor-not-allowed'}
                `}
              >
                 <BeakerIcon size={16} className="md:w-[18px] md:h-[18px]" /> {t.simulation}
              </button>
          ) : (
              !isResultRevealed && (
                <button 
                    onClick={onShowResult}
                    className="flex items-center gap-2 px-6 md:px-8 py-3 md:py-4 rounded-lg font-bold text-sm md:text-base uppercase tracking-wider bg-lab-safe hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/30 transition-all animate-[bounce_2s_infinite]"
                >
                    <Eye size={18} className="md:w-[20px] md:h-[20px]" /> {t.showResult}
                </button>
              )
          )}
      </div>
    </div>
  );
};