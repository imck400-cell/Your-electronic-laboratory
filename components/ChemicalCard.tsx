import React from 'react';
import { Chemical, PhysicalState } from '../types';
import { SAFETY_ICONS, TRANSLATIONS } from '../constants';
import { Skull, Flame } from 'lucide-react';

interface ChemicalCardProps {
  chemical: Chemical;
  onSelect: (chem: Chemical) => void;
  isSelected: boolean;
  disabled: boolean;
  lang: 'en' | 'ar';
}

export const ChemicalCard: React.FC<ChemicalCardProps> = ({ chemical, onSelect, isSelected, disabled, lang }) => {
  const StateIcon = chemical.state === PhysicalState.LIQUID ? SAFETY_ICONS.LIQUID 
                  : chemical.state === PhysicalState.GAS ? SAFETY_ICONS.GAS 
                  : SAFETY_ICONS.SOLID;

  const t = TRANSLATIONS[lang];
  // @ts-ignore
  const translatedChem = t.chemicals[chemical.id] || { name: chemical.name, desc: chemical.description };

  return (
    <button
      onClick={() => onSelect(chemical)}
      disabled={disabled}
      className={`
        group relative w-full p-4 rounded-xl border transition-all duration-300
        ${lang === 'ar' ? 'text-right' : 'text-left'}
        ${isSelected 
          ? 'bg-lab-accent/10 border-lab-accent shadow-[0_0_15px_rgba(56,189,248,0.3)]' 
          : 'bg-lab-panel border-slate-700 hover:border-slate-500 hover:bg-slate-800'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2 w-full">
          <div className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center ${chemical.color} backdrop-blur-md border border-white/10`}>
            <StateIcon size={16} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm text-white group-hover:text-lab-accent transition-colors truncate">{translatedChem.name}</h3>
            <p className="font-mono text-xs text-slate-400">{chemical.formula}</p>
          </div>
        </div>
      </div>

      <div className={`flex gap-1 mt-2 ${lang === 'ar' ? 'justify-start' : 'justify-end'}`}>
        {chemical.isToxic && (
          <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-lab-danger/20 text-lab-danger border border-lab-danger/30">
            <Skull size={10} /> {t.toxic}
          </span>
        )}
        {chemical.isFlammable && (
          <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-lab-warning/20 text-lab-warning border border-lab-warning/30">
            <Flame size={10} /> {t.flammable}
          </span>
        )}
      </div>
    </button>
  );
};