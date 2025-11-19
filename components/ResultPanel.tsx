import React from 'react';
import { ReactionResult, DangerLevel } from '../types';
import { AlertOctagon, ShieldCheck, AlertTriangle, Flame, Info } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface ResultPanelProps {
  result: ReactionResult;
  lang: 'en' | 'ar';
}

export const ResultPanel: React.FC<ResultPanelProps> = ({ result, lang }) => {
  const t = TRANSLATIONS[lang];
  
  const getDangerColor = (level: DangerLevel) => {
    switch(level) {
        case DangerLevel.SAFE: return 'text-lab-safe border-lab-safe bg-lab-safe/10';
        case DangerLevel.MODERATE: return 'text-lab-warning border-lab-warning bg-lab-warning/10';
        case DangerLevel.DANGEROUS: return 'text-orange-500 border-orange-500 bg-orange-500/10';
        case DangerLevel.EXTREME: return 'text-lab-danger border-lab-danger bg-lab-danger/10';
    }
  };

  const DangerIcon = result.dangerLevel === DangerLevel.SAFE ? ShieldCheck : 
                     result.dangerLevel === DangerLevel.MODERATE ? Info :
                     result.dangerLevel === DangerLevel.EXTREME ? AlertOctagon : AlertTriangle;
  
  // Map the API English enum to localized text
  const localizedDangerLevel = t.dangerLevels[result.dangerLevel] || result.dangerLevel;

  return (
    <div className="h-full animate-[slideUp_0.5s_ease-out]">
        <div className={`h-full rounded-3xl p-6 border flex flex-col gap-4 backdrop-blur-md bg-slate-900/50 ${getDangerColor(result.dangerLevel).split(' ')[1]}`}>
            
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-slate-400 text-xs font-mono uppercase tracking-widest mb-1">{t.reactionOutcome}</h2>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${getDangerColor(result.dangerLevel)}`}>
                        <DangerIcon size={16} />
                        <span className="font-bold text-sm uppercase">{localizedDangerLevel}</span>
                    </div>
                </div>
            </div>

            {/* Equation */}
            <div className="bg-black/40 rounded-xl p-4 border border-white/10" dir="ltr">
                <p className="font-mono text-lg md:text-xl text-center text-white break-words">
                    {result.equation}
                </p>
            </div>

            {/* Description */}
            <div className="space-y-4 flex-grow overflow-y-auto custom-scrollbar pr-2">
                <div>
                    <h3 className="text-lab-accent text-sm font-bold mb-1">{t.scientificDesc}</h3>
                    <p className="text-slate-300 text-sm leading-relaxed">{result.description}</p>
                </div>

                <div>
                    <h3 className="text-purple-400 text-sm font-bold mb-1">{t.visualObs}</h3>
                    <p className="text-slate-300 text-sm leading-relaxed italic">"{result.visualEffect}"</p>
                </div>

                {result.dangerLevel !== DangerLevel.SAFE && (
                    <div className="bg-red-950/30 border border-red-900/50 rounded-lg p-3 flex gap-3 items-start">
                        <Flame className="text-red-500 shrink-0 mt-0.5" size={16} />
                        <div>
                             <h3 className="text-red-400 text-sm font-bold">{t.safetyProtocol}</h3>
                             <p className="text-red-200/70 text-xs mt-1">{result.safetyWarning}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};