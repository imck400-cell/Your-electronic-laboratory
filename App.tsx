import React, { useState } from 'react';
import { Chemical, SelectedChemical, SimulationState, PhysicalState } from './types';
import { INITIAL_INVENTORY, TRANSLATIONS } from './constants';
import { ChemicalCard } from './components/ChemicalCard';
import { Beaker } from './components/Beaker';
import { ResultPanel } from './components/ResultPanel';
import { SafetyModal } from './components/SafetyModal';
import { simulateReaction } from './services/geminiService';
import { FlaskConical, FileText, Download, Printer, Share2, Globe, PlusCircle, MessageCircle, ArrowLeft, Atom } from 'lucide-react';

const App: React.FC = () => {
  // State for Landing Page
  const [hasEntered, setHasEntered] = useState(false);

  // App State
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [selectedChemicals, setSelectedChemicals] = useState<SelectedChemical[]>([]);
  const [simulationState, setSimulationState] = useState<SimulationState>({ status: 'idle', result: null });
  const [isSafetyModalOpen, setIsSafetyModalOpen] = useState(false);
  const [preCalcWarnings, setPreCalcWarnings] = useState<string[]>([]);
  const [isResultRevealed, setIsResultRevealed] = useState(false);

  const t = TRANSLATIONS[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  // Handle selecting chemicals
  const handleSelectChemical = (chem: Chemical) => {
    if (selectedChemicals.find(c => c.id === chem.id)) return; // Prevent duplicates
    if (selectedChemicals.length >= 2) return; // Max 2

    const newSelection: SelectedChemical = {
        ...chem,
        amount: 50, // Default amount
        unit: chem.state === PhysicalState.LIQUID ? 'mL' : 'g'
    };

    setSelectedChemicals(prev => [...prev, newSelection]);

    // If adding to a finished project, reset state
    if (simulationState.status === 'complete') {
       handleNewProject();
       setSelectedChemicals([newSelection]); 
    }
  };

  // Handle updating amount
  const handleUpdateAmount = (id: string, amount: number) => {
    setSelectedChemicals(prev => prev.map(c => c.id === id ? { ...c, amount } : c));
  };

  // Handle removing chemicals
  const handleRemoveChemical = (id: string) => {
    setSelectedChemicals(prev => prev.filter(c => c.id !== id));
    if (simulationState.status === 'complete') {
        handleNewProject();
    } else {
        setSimulationState({ status: 'idle', result: null });
    }
  };

  const handleNewProject = () => {
    setSelectedChemicals([]);
    setSimulationState({ status: 'idle', result: null });
    setIsResultRevealed(false);
  };

  const toggleLanguage = () => {
    setLang(prev => prev === 'ar' ? 'en' : 'ar');
  };

  const handleShowResult = () => {
    setIsResultRevealed(true);
  };

  // Export Functions
  const generateReportText = () => {
    if (!simulationState.result) return "";
    const r = simulationState.result;
    const inputs = selectedChemicals.map(c => `${c.name} (${c.amount}${c.unit})`).join(' + ');

    return `
${t.appTitle}
-------------------------
Inputs: ${inputs}
${t.reactionOutcome}: ${r.dangerLevel}
Equation: ${r.equation}

${t.scientificDesc}:
${r.description}

${t.visualObs}:
${r.visualEffect}

${t.safetyProtocol}:
${r.safetyWarning}
-------------------------
${t.footerRights}
${t.contact}
    `.trim();
  };

  const exportTXT = () => {
    if (!simulationState.result) return;
    const element = document.createElement("a");
    const file = new Blob([generateReportText()], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "chem_lab_report.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const exportExcel = () => {
     if (!simulationState.result) return;
     // Simple CSV export
     const r = simulationState.result;
     const inputs = selectedChemicals.map(c => `${c.name} (${c.amount}${c.unit})`).join(' + ');
     const csvContent = `data:text/csv;charset=utf-8,Inputs,Equation,DangerLevel,Description,Safety\n"${inputs}","${r.equation}","${r.dangerLevel}","${r.description.replace(/"/g, '""')}","${r.safetyWarning.replace(/"/g, '""')}"`;
     const encodedUri = encodeURI(csvContent);
     const link = document.createElement("a");
     link.setAttribute("href", encodedUri);
     link.setAttribute("download", "chem_lab_data.csv");
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
  };

  const printPDF = () => {
    window.print();
  };

  const sendWhatsAppResult = () => {
    if (!simulationState.result) return;
    const text = encodeURIComponent(generateReportText());
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  // Specific WhatsApp contact for the Entrance Screen
  const contactSupervisor = () => {
    window.open(`https://wa.me/967780804012`, '_blank');
  };

  // Initiate mixing - First check safety visually/logically
  const initiateMix = () => {
    if (selectedChemicals.length !== 2) return;

    const hasToxic = selectedChemicals.some(c => c.isToxic);
    const hasFlammable = selectedChemicals.some(c => c.isFlammable);
    const hasIncompatibleTags = hasToxic || hasFlammable;

    if (hasIncompatibleTags) {
      const warnings = [];
      if (hasToxic) warnings.push(t.toxic);
      if (hasFlammable) warnings.push(t.flammable);
      
      setPreCalcWarnings(warnings);
      setIsSafetyModalOpen(true);
    } else {
      runSimulation();
    }
  };

  const runSimulation = async () => {
    setIsSafetyModalOpen(false);
    setSimulationState({ status: 'mixing', result: null });
    setIsResultRevealed(false);

    // Visual delay for "Mixing" animation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setSimulationState(prev => ({ ...prev, status: 'analyzing' }));

    // Call Gemini API, passing the current language
    const result = await simulateReaction(selectedChemicals[0], selectedChemicals[1], lang);

    setSimulationState({
      status: 'complete',
      result: result
    });
  };

  // --- RENDERING: LANDING PAGE ---
  if (!hasEntered) {
    return (
      <div className="relative h-screen w-full bg-lab-dark text-white overflow-hidden flex flex-col items-center justify-center" dir="rtl">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800/40 via-lab-dark to-lab-dark z-0"></div>
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20">
           <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-lab-accent/20 rounded-full blur-[100px] animate-pulse"></div>
           <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse [animation-delay:2s]"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center p-4 max-w-3xl w-full animate-[fadeIn_1s_ease-out]">
          
          {/* Logo / Icon - Responsive sizes */}
          <div className="mb-6 p-4 md:p-6 bg-slate-800/50 rounded-full border-2 border-lab-accent/30 shadow-[0_0_30px_rgba(56,189,248,0.2)] animate-bubble">
             <Atom className="w-16 h-16 md:w-24 md:h-24 text-lab-accent" />
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-lab-accent to-white mb-2 font-sans tracking-tight">
            مختبرك الإلكتروني
          </h1>
          <h2 className="text-xl md:text-3xl lg:text-4xl text-slate-400 font-light mb-8 md:mb-12">
            بين يديك
          </h2>

          {/* Credits Card */}
          <div className="w-full max-w-xs md:max-w-md bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-2xl p-6 md:p-8 shadow-2xl mb-10 transform hover:scale-105 transition-transform duration-300">
             <div className="mb-6">
               <p className="text-slate-400 text-xs md:text-sm mb-1">إعداد المشرف التربوي</p>
               <p className="text-xl md:text-2xl font-bold text-white">إبراهيم دخان</p>
             </div>
             
             <div className="flex flex-col gap-3">
                <div className="flex items-center justify-center gap-2 text-slate-300 text-xs md:text-sm">
                   <span>للتواصل الاتصال أو واتساب عبر الرقم:</span>
                </div>
                
                <button 
                  onClick={contactSupervisor}
                  className="flex items-center justify-center gap-3 w-full py-3 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-lg shadow-lg shadow-green-900/30 transition-all group"
                >
                  <MessageCircle className="group-hover:animate-bounce" />
                  <span className="font-mono dir-ltr text-base md:text-lg">967780804012</span>
                </button>
             </div>
          </div>

          {/* Login Section */}
          <div className="w-full max-w-xs md:max-w-md bg-slate-900/80 backdrop-blur-md border border-slate-700 rounded-2xl p-6 md:p-8 shadow-2xl mb-10 transform transition-all">
             <h3 className="text-xl text-white font-bold mb-4 text-center">تسجيل الدخول</h3>
             <input 
               type="text" 
               placeholder="اسم الطالب / المستخدم" 
               className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white mb-6 focus:outline-none focus:border-lab-accent text-center"
             />
             <button 
               onClick={() => setHasEntered(true)}
               className="w-full group relative py-3 md:py-4 bg-gradient-to-r from-lab-accent to-blue-600 rounded-lg font-bold text-lg md:text-xl text-white shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:shadow-[0_0_40px_rgba(56,189,248,0.6)] hover:scale-[1.02] transition-all duration-300 overflow-hidden"
             >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                <span className="relative flex items-center justify-center gap-3">
                  دخول للبرنامج <ArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                </span>
             </button>
          </div>

        </div>
        
        {/* Footer on Entrance */}
        <div className="absolute bottom-4 z-10 text-center opacity-50 px-4">
           <p className="text-[10px] text-slate-500">جميع الحقوق محفوظة للمستشار الإداري والتربوي إبراهيم دخان</p>
        </div>
      </div>
    );
  }

  // --- RENDERING: MAIN APP ---
  return (
    <div className="flex flex-col h-screen w-full bg-lab-dark text-white font-sans overflow-hidden" dir={dir}>
      {/* Top Bar - Export & Lang */}
      <div className="h-14 bg-slate-900/80 border-b border-slate-700 flex items-center justify-between px-4 shrink-0 backdrop-blur z-20">
          <div className="flex gap-2">
             <button onClick={handleNewProject} className="flex items-center gap-2 px-3 py-1.5 bg-lab-accent text-lab-dark hover:bg-sky-400 rounded text-xs font-bold transition-colors shadow-lg shadow-sky-900/20">
                 <PlusCircle size={14} /> {t.newProject}
             </button>
             <button onClick={toggleLanguage} className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs font-bold border border-slate-600 transition-colors">
                 <Globe size={14} /> {lang === 'ar' ? 'English' : 'عربي'}
             </button>
          </div>

          <div className="flex gap-2">
             <button onClick={exportTXT} disabled={!simulationState.result} className="p-2 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-30" title={t.exportTxt}><FileText size={18}/></button>
             <button onClick={exportExcel} disabled={!simulationState.result} className="p-2 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-30" title={t.exportExcel}><Download size={18}/></button>
             <button onClick={printPDF} disabled={!simulationState.result} className="p-2 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-30" title={t.exportPdf}><Printer size={18}/></button>
             <button onClick={sendWhatsAppResult} disabled={!simulationState.result} className="p-2 hover:bg-slate-700 rounded text-green-400 disabled:opacity-30" title={t.sendWhatsapp}><Share2 size={18}/></button>
          </div>
      </div>

      {/* Main Body - Responsive Layout: Column on Mobile (Inventory Top), Row on Desktop */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Safety Modal */}
        <SafetyModal 
            isOpen={isSafetyModalOpen}
            onConfirm={runSimulation}
            onCancel={() => setIsSafetyModalOpen(false)}
            warnings={preCalcWarnings}
            lang={lang}
        />

        {/* Sidebar: Inventory */}
        {/* Mobile: Top Section (35% height). Desktop: Side Section (Width 80) */}
        <div className="w-full h-[35vh] lg:h-full lg:w-80 flex flex-col border-b lg:border-b-0 lg:border-r lg:border-l border-slate-800 bg-lab-panel z-10 shadow-2xl shrink-0 order-1">
            <div className="p-4 md:p-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur shrink-0">
              <div className="flex items-center gap-3 text-lab-accent mb-1">
                  <FlaskConical className="fill-current w-5 h-5 md:w-6 md:h-6" />
                  <h1 className="font-bold text-lg md:text-xl tracking-tight">{t.appTitle}</h1>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-3 md:p-4 custom-scrollbar">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 px-1 sticky top-0 bg-lab-panel py-1 z-10">{t.inventory}</div>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 md:gap-3">
                  {INITIAL_INVENTORY.map(chem => (
                  <ChemicalCard 
                      key={chem.id} 
                      chemical={chem} 
                      onSelect={handleSelectChemical}
                      isSelected={selectedChemicals.some(c => c.id === chem.id)}
                      disabled={selectedChemicals.length >= 2 && !selectedChemicals.some(c => c.id === chem.id) || simulationState.status === 'mixing' || simulationState.status === 'analyzing'}
                      lang={lang}
                  />
                  ))}
              </div>
            </div>
        </div>

        {/* Main Content Area: Beaker + Results */}
        <main className="flex-1 flex flex-col relative overflow-y-auto overflow-x-hidden bg-lab-dark order-2">
            {/* Background decorative elements */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800/30 via-lab-dark to-lab-dark -z-10"></div>
            <div className="absolute top-10 right-10 w-96 h-96 bg-lab-accent/5 rounded-full blur-3xl pointer-events-none animate-pulse-fast"></div>

            <div className="flex-1 p-4 md:p-12 flex flex-col gap-8 items-center justify-start lg:justify-center min-h-min pb-20">
                
                {/* Reaction Chamber */}
                <div className="w-full lg:max-w-lg shrink-0">
                    <Beaker 
                      selectedChemicals={selectedChemicals}
                      simulationState={simulationState}
                      onRemove={handleRemoveChemical}
                      onMix={initiateMix}
                      onShowResult={handleShowResult}
                      onUpdateAmount={handleUpdateAmount}
                      isResultRevealed={isResultRevealed}
                      lang={lang}
                    />
                </div>

                {/* Results Panel - Animated appearing below */}
                {isResultRevealed && simulationState.result && (
                    <div className="w-full lg:max-w-2xl animate-[slideUp_0.5s_ease-out]">
                      <ResultPanel result={simulationState.result} lang={lang} />
                    </div>
                )}
            </div>
        </main>
      </div>

      {/* Footer */}
      <div className="bg-slate-950 border-t border-slate-800 p-2 text-center shrink-0 z-30">
          <p className="text-[10px] md:text-xs text-slate-500">
             {t.footerRights} | <span className="text-lab-accent font-mono">{t.footerContact}</span>
          </p>
      </div>
    </div>
  );
};

export default App;