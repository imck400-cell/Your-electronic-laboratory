import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

interface SafetyModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  warnings: string[];
  lang: 'en' | 'ar';
}

export const SafetyModal: React.FC<SafetyModalProps> = ({ isOpen, onConfirm, onCancel, warnings, lang }) => {
  if (!isOpen) return null;
  const t = TRANSLATIONS[lang];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{direction: lang === 'ar' ? 'rtl' : 'ltr'}}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onCancel}></div>
      
      <div className="relative w-full max-w-md bg-slate-900 border border-lab-danger rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.2)] p-6 overflow-hidden animate-[scaleIn_0.2s_ease-out]">
        {/* Decorative strip */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-lab-danger via-orange-500 to-lab-danger"></div>

        <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-lab-danger/10 rounded-full border border-lab-danger/20">
                <AlertTriangle className="text-lab-danger" size={32} />
            </div>
            <div>
                <h2 className="text-xl font-bold text-white">{t.safetyWarningTitle}</h2>
                <p className="text-lab-danger font-mono text-xs uppercase tracking-widest">{t.safetyWarningSubtitle}</p>
            </div>
        </div>

        <div className="bg-lab-danger/5 rounded-lg border border-lab-danger/10 p-4 mb-6">
            <ul className="list-disc list-inside space-y-1">
                {warnings.map((w, i) => (
                    <li key={i} className="text-lab-danger text-sm font-semibold">{w}</li>
                ))}
            </ul>
        </div>

        <p className="text-slate-400 text-xs mb-6">
           {t.safetyProceedQuestion}
        </p>

        <div className="flex gap-3">
            <button 
                onClick={onCancel}
                className="flex-1 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors"
            >
                {t.cancel}
            </button>
            <button 
                onClick={onConfirm}
                className="flex-1 py-3 rounded-lg bg-lab-danger hover:bg-red-600 text-white font-semibold shadow-lg shadow-red-900/20 transition-all flex items-center justify-center gap-2"
            >
                <Check size={18} /> {t.proceed}
            </button>
        </div>
      </div>
    </div>
  );
};