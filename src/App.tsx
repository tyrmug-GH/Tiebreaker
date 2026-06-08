import React, { useState, useEffect } from 'react';
import { DecisionResult, AnalysisType, ProConItem, ComparisonOption, ComparisonCriterion, ComparisonMatrixCell } from './types';
import { INITIAL_DECISIONS, DECISION_SUGGESTIONS } from './data';
import ProsConsView from './components/ProsConsView';
import ComparisonView from './components/ComparisonView';
import SwotView from './components/SwotView';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  History, 
  Lightbulb, 
  GitCompare, 
  Grid, 
  LineChart, 
  Loader2, 
  Search, 
  HelpCircle,
  HelpCircle as QuestionIcon,
  BookOpen, 
  CornerDownRight, 
  CheckCircle,
  XCircle,
  AlertOctagon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [decisions, setDecisions] = useState<DecisionResult[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // New Decision Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [context, setContext] = useState('');
  const [type, setType] = useState<AnalysisType>('pros_cons');
  
  // Loading & Error States
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('tiebreaker_decisions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setDecisions(parsed);
        if (parsed.length > 0) {
          setActiveId(parsed[0].id);
        }
      } catch (e) {
        console.error("Local storage corruption. Loading defaults.", e);
        setDecisions(INITIAL_DECISIONS);
        localStorage.setItem('tiebreaker_decisions', JSON.stringify(INITIAL_DECISIONS));
        setActiveId(INITIAL_DECISIONS[0].id);
      }
    } else {
      setDecisions(INITIAL_DECISIONS);
      localStorage.setItem('tiebreaker_decisions', JSON.stringify(INITIAL_DECISIONS));
      setActiveId(INITIAL_DECISIONS[0].id);
    }
  }, []);

  // Save to localStorage when changed
  const saveDecisions = (updatedDecisions: DecisionResult[]) => {
    setDecisions(updatedDecisions);
    localStorage.setItem('tiebreaker_decisions', JSON.stringify(updatedDecisions));
  };

  // Loading Quip Simulation Rotation
  const loadingQuips = [
    "Spinning up the game-theoretic parameters...",
    "Consulting statistical opportunity cost profiles...",
    "Calibrating neural trade-off coefficient weights...",
    "Applying SWOT force multiplier matrix dimensions...",
    "Removing human subjective cognitive biases...",
    "Shattering the analytical tiebreaker threshold..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingQuips.length);
      }, 2400);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSuggestionClick = (sug: typeof DECISION_SUGGESTIONS[0]) => {
    setTitle(sug.title);
    setDescription(sug.description);
    setContext(sug.context);
    setType(sug.type);
    // Smooth scroll back to top of form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Triggers decision analysis via backend API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setErrorStatus(null);

    try {
      const response = await fetch('/api/decisions/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          context: context.trim(),
          type
        })
      });

      if (!response.ok) {
        const errObj = await response.json().catch(() => ({ error: 'Communication breakdown with backend.' }));
        throw new Error(errObj.error || `HTTP error ${response.status}`);
      }

      const rawResult = await response.json();

      // Assemble into DecisionResult model
      const newDilemma: DecisionResult = {
        id: `dilemma-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        context: context.trim(),
        type,
        createdAt: new Date().toISOString(),
        ...(type === 'pros_cons' ? { prosConsData: rawResult } : {}),
        ...(type === 'comparison' ? { comparisonData: rawResult } : {}),
        ...(type === 'swot' ? { swotData: rawResult } : {})
      };

      const updated = [newDilemma, ...decisions];
      saveDecisions(updated);
      setActiveId(newDilemma.id);

      // Clean inputs
      setTitle('');
      setDescription('');
      setContext('');
      setType('pros_cons');

    } catch (err: any) {
      console.error(err);
      setErrorStatus(err.message || 'Unable to analyze decision. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  // Interactive callbacks when weight handles are moved locally of a saved decision
  const handleProsConsUpdate = (items: ProConItem[]) => {
    if (!activeId) return;
    const updated = decisions.map(d => {
      if (d.id === activeId && d.prosConsData) {
        return {
          ...d,
          prosConsData: {
            ...d.prosConsData,
            items
          }
        };
      }
      return d;
    });
    saveDecisions(updated);
  };

  const handleComparisonUpdate = (matrixState: { 
    options: ComparisonOption[]; 
    criteria: ComparisonCriterion[]; 
    matrix: ComparisonMatrixCell[] 
  }) => {
    if (!activeId) return;
    const updated = decisions.map(d => {
      if (d.id === activeId && d.comparisonData) {
        return {
          ...d,
          comparisonData: {
            ...d.comparisonData,
            ...matrixState
          }
        };
      }
      return d;
    });
    saveDecisions(updated);
  };

  const handleDeleteDecision = (idToDelete: string) => {
    const updated = decisions.filter(d => d.id !== idToDelete);
    saveDecisions(updated);
    if (activeId === idToDelete) {
      setActiveId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const filteredDecisions = decisions.filter(d => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (d.description && d.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeDecision = decisions.find(d => d.id === activeId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="applet-viewport">
      
      {/* HEADER BAR */}
      <header className="bg-slate-900 text-white py-3 px-6 shadow-md border-b border-indigo-950/40 relative z-30" id="global-header">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-md shadow-indigo-600/30 animate-pulse">
              <GitCompare className="w-5 h-5 -rotate-90" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-sans tracking-tight flex items-center gap-2">
                The Tiebreaker
                <span className="text-[10px] bg-indigo-505 bg-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded-full border border-indigo-500/35">
                  AI Advisor
                </span>
              </h1>
              <p className="text-[10px] text-slate-400">Tactical consensus & multi-variable decision model suite</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex text-[11px] text-slate-450 font-mono text-slate-400">
              System: Online UTC (2026)
            </span>
            <button 
              onClick={() => setActiveId(null)}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              New Dilemma
            </button>
          </div>
        </div>
      </header>

      {/* COMPACT SUB-HERO INFO CARD */}
      <section className="bg-gradient-to-r from-indigo-900 to-indigo-950 text-white/90 py-1.5 px-6 shrink-0 border-b border-indigo-950/80 text-xs text-center font-medium font-sans">
        🚀 Stuck in analysis paralysis? Put arguments to rest with custom sliders, SWOT audits, and multi-option matrices.
      </section>

      {/* CORE WORKSPACE GRID */}
      <div className="max-w-7xl mx-auto w-full flex-grow flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 relative z-10" id="main-content-layout">
        
        {/* SIDEBAR: SELECTION LIST (4 Cols on width / full span) */}
        <aside className="w-full lg:w-[290px] shrink-0 bg-white flex flex-col border-b lg:border-b-0 divide-y divide-slate-100" id="sidebar-panel">
          
          {/* SEARCH & ADD CONTAINER */}
          <div className="p-4 space-y-3 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input 
                type="text" 
                placeholder="Search past dilemmas..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200/80 hover:border-slate-300 rounded-xl pl-9 pr-4 py-2.5 outline-indigo-500 transition-colors"
                id="search-input"
              />
            </div>
            
            <button 
              onClick={() => setActiveId(null)}
              className="w-full text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100/80 py-2.5 rounded-xl border border-indigo-100 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Analyze New Dilemma
            </button>
          </div>

          {/* SKELETON LIST */}
          <div className="flex-1 overflow-y-auto max-h-[300px] lg:max-h-[calc(100vh-185px)] custom-scrollbar" id="decisions-history-list">
            <div className="p-3 bg-slate-50/50 flex items-center gap-1.5 px-4 pb-2">
              <History className="w-3.5 h-3.5 text-slate-400 font-bold" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Decision Portfolio</span>
            </div>

            {filteredDecisions.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <span className="block text-xs">No dilemmas saved. Start resolving dilemmas now!</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredDecisions.map(item => {
                  const isActive = activeId === item.id;
                  
                  // Label badge for different formats
                  let badgeText = 'Pros & Cons';
                  let badgeColors = 'bg-teal-50 text-teal-700 border-teal-100';
                  if (item.type === 'comparison') {
                    badgeText = 'Comparison';
                    badgeColors = 'bg-indigo-50 text-indigo-700 border-indigo-100';
                  } else if (item.type === 'swot') {
                    badgeText = 'SWOT';
                    badgeColors = 'bg-sky-50 text-sky-700 border-sky-100';
                  }

                  return (
                    <div 
                      key={item.id} 
                      onClick={() => setActiveId(item.id)}
                      className={`group p-4 text-left transition-all relative block focus:outline-none cursor-pointer ${
                        isActive 
                          ? 'bg-slate-50/80 border-l-4 border-indigo-650 ring-1 ring-slate-100' 
                          : 'hover:bg-slate-50/40 border-l-4 border-transparent'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${badgeColors}`}>
                          {badgeText}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteDecision(item.id); }}
                          className="opacity-0 group-hover:opacity-100 hover:text-rose-500 text-slate-350 p-0.5 rounded hover:bg-slate-100 transition-all"
                          title="Delete dilemma log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h4 className="text-xs font-bold text-slate-800 line-clamp-2 mt-1.5">
                        {item.title}
                      </h4>
                      {item.description && (
                        <p className="text-[10px] text-slate-400 line-clamp-1 mt-1 leading-normal">
                          {item.description}
                        </p>
                      )}
                      <span className="text-[9px] font-mono font-semibold text-slate-400 block mt-2 text-right">
                        {new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* WORKSPACE CONTENT AREA (8 Cols on width) */}
        <main className="flex-1 bg-white p-6 relative z-10" id="main-content-display">
          
          {/* GENERAL ANALYSIS PANEL (DECISION LOADED) */}
          {activeDecision ? (
            <div className="space-y-6" id="loaded-dilemma-workspace">
              
              {/* Dilemma title block */}
              <div className="flex flex-col md:flex-row items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-150 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {activeDecision.type === 'pros_cons' && 'Pros vs Cons Matrix'}
                      {activeDecision.type === 'comparison' && 'Multi-Criteria Comparison Matrix'}
                      {activeDecision.type === 'swot' && 'SWOT Quadrant Audit'}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Generated {new Date(activeDecision.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight leading-tight">
                    {activeDecision.title}
                  </h2>
                  
                  {activeDecision.description && (
                    <p className="text-sm text-slate-500 leading-relaxed max-w-3xl">
                      {activeDecision.description}
                    </p>
                  )}
                  {activeDecision.context && (
                    <div className="flex items-start gap-1 text-xs text-slate-450 text-slate-400 mt-2 bg-slate-50/50 py-1.5 px-3 rounded-lg border border-slate-100">
                      <CornerDownRight className="w-3.5 h-3.5 mt-0.5 text-indigo-500 flex-shrink-0" />
                      <span><strong>Individual Context constraints:</strong> {activeDecision.context}</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteDecision(activeDecision.id)}
                  className="px-3.5 py-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 text-xs font-semibold rounded-xl border border-slate-100 hover:border-rose-100 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Discard Record
                </button>
              </div>

              {/* RENDER THE SUB-COMPONENTS */}
              <div>
                {activeDecision.type === 'pros_cons' && activeDecision.prosConsData && (
                  <ProsConsView 
                    initialItems={activeDecision.prosConsData.items}
                    summary={activeDecision.prosConsData.summary}
                    recommendation={activeDecision.prosConsData.recommendation}
                    onUpdateItems={handleProsConsUpdate}
                  />
                )}

                {activeDecision.type === 'comparison' && activeDecision.comparisonData && (
                  <ComparisonView 
                    options={activeDecision.comparisonData.options}
                    criteria={activeDecision.comparisonData.criteria}
                    matrix={activeDecision.comparisonData.matrix}
                    summary={activeDecision.comparisonData.summary}
                    recommendation={activeDecision.comparisonData.recommendation}
                    onUpdate={handleComparisonUpdate}
                  />
                )}

                {activeDecision.type === 'swot' && activeDecision.swotData && (
                  <SwotView 
                    strengths={activeDecision.swotData.strengths}
                    weaknesses={activeDecision.swotData.weaknesses}
                    opportunities={activeDecision.swotData.opportunities}
                    threats={activeDecision.swotData.threats}
                    summary={activeDecision.swotData.summary}
                    recommendation={activeDecision.swotData.recommendation}
                  />
                )}
              </div>
            </div>
          ) : (
            /* ANALYZE NEW FORM INSTEAD */
            <div className="max-w-3xl mx-auto space-y-8" id="empty-workspace-form">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto border border-indigo-100 shadow-3xs">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold font-sans tracking-tight text-slate-800">
                  Formulate a Decision Dilemma
                </h3>
                <p className="text-slate-400 text-sm max-w-md mx-auto">
                  Provide your options or dilemma, select a strategic framework layout, and let AI dissect the variables under weights.
                </p>
              </div>

              {/* API KEY CONFIG WARNING BAR (SAFE LAZY MODE) */}
              <div className="bg-indigo-50/40 p-4 border border-indigo-100/60 rounded-xl space-y-1 text-slate-700">
                <span className="text-xs font-bold text-indigo-800 block">⚡ How it works:</span>
                <p className="text-xs text-slate-600 leading-normal">
                  The Tiebreaker operates directly via standard server-side Gemini 3.5 models. 
                  Below, type any major life dilemma or business puzzle, select the analysis format, and hit <strong>Solve</strong>.
                </p>
              </div>

              {/* CORE INPUT FORM */}
              <form onSubmit={handleSubmit} className="bg-white border border-slate-150 p-6 rounded-2xl shadow-sm space-y-5" id="analysis-form">
                
                <div className="space-y-4">
                  
                  {/* Dilemma Input */}
                  <label className="block space-y-1.5" id="title-field">
                    <span className="text-xs font-bold text-slate-600 flex items-center justify-between">
                      Dilemma / Decision Topic
                      <span className="text-[10px] text-indigo-600 font-mono">Required</span>
                    </span>
                    <input 
                      type="text" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Should I move to San Francisco or stay in my hometown?"
                      className="w-full text-sm border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 outline-indigo-500 tracking-tight transition-colors shadow-2xs"
                      required
                    />
                  </label>

                  {/* Core Description */}
                  <label className="block space-y-1.5">
                    <span className="text-xs font-bold text-slate-600">
                      Options & Context Details (Optional)
                    </span>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      placeholder="Explain the options you are deciding between. Provide salaries, location costs, or personal happiness indexes to help the model gauge."
                      className="w-full text-sm border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-2.5 outline-indigo-500 leading-relaxed transition-colors shadow-2xs"
                    />
                  </label>

                  {/* Context limitations */}
                  <label className="block space-y-1.5">
                    <span className="text-xs font-bold text-slate-600">
                      Constraints / Primary Fears (Optional)
                    </span>
                    <input 
                      type="text" 
                      value={context}
                      onChange={(e) => setContext(e.target.value)}
                      placeholder="e.g., Budget cap is $6,000, must complete this shift within 3 months, key priority is stress reduction."
                      className="w-full text-sm border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-2.5 outline-indigo-500 transition-colors shadow-2xs"
                    />
                  </label>

                  {/* Framework Selection Cards */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-600">Select Decision Framework</span>
                    
                    <div className="grid sm:grid-cols-3 gap-3" id="framework-selector">
                      
                      {/* Format Option 1: Pros & Cons */}
                      <button
                        type="button"
                        onClick={() => setType('pros_cons')}
                        className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                          type === 'pros_cons'
                            ? 'bg-indigo-50/20 border-indigo-600 ring-1 ring-indigo-600'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`p-1 rounded-md ${type === 'pros_cons' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            <GitCompare className="w-4 h-4 translate-y-[-0.5px]" />
                          </div>
                          <span className="text-xs font-bold text-slate-800">Pros & Cons</span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-normal mt-2">
                          Balanced pros vs cons. Drag importance weights to inspect weighted outcome score.
                        </p>
                      </button>

                      {/* Format Option 2: Comparison Tab */}
                      <button
                        type="button"
                        onClick={() => setType('comparison')}
                        className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                          type === 'comparison'
                            ? 'bg-indigo-50/20 border-indigo-600 ring-1 ring-indigo-600'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`p-1 rounded-md ${type === 'comparison' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            <Grid className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-slate-800">Comparison Table</span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-normal mt-2">
                          Compare 2-4 alternative paths against custom criteria scores to calculate the math winner.
                        </p>
                      </button>

                      {/* Format Option 3: SWOT Analysis */}
                      <button
                        type="button"
                        onClick={() => setType('swot')}
                        className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                          type === 'swot'
                            ? 'bg-indigo-50/20 border-indigo-600 ring-1 ring-indigo-600'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`p-1 rounded-md ${type === 'swot' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            <LineChart className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-slate-800">SWOT Audit</span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-normal mt-2">
                          In-depth audit of internal Strengths, Weaknesses, and external Opportunities & Threats.
                        </p>
                      </button>

                    </div>
                  </div>

                </div>

                {/* ERROR PANEL (IF ARISES) */}
                {errorStatus && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl flex items-start gap-2.5"
                    id="error-block"
                  >
                    <AlertOctagon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold">Analysis Failed:</strong>
                      <p className="mt-1 font-sans">{errorStatus}</p>
                      <span className="text-[10px] text-rose-500 block mt-1">
                        Please verify that you have added your **GEMINI_API_KEY** under Settings &gt; Secrets menu inside AI Studio!
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* Submit button layout */}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm py-3 px-6 rounded-xl shadow-md cursor-pointer hover:shadow-indigo-600/10 transition flex items-center justify-center gap-2"
                  >
                    Calculate Trade-offs with AI
                    <Sparkles className="w-4 h-4 animate-spin-slow" />
                  </button>
                </div>

              </form>

              {/* QUICK SUGGESTIONS CARDS GRID */}
              <div className="space-y-3" id="quick-suggestions-panel">
                <div className="flex items-center gap-1.5 px-1">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                    Need Inspiration? Pick a classic puzzle template:
                  </h4>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {DECISION_SUGGESTIONS.map((sug, idx) => {
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSuggestionClick(sug)}
                        className="bg-white border hover:bg-indigo-50/20 border-slate-200/60 hover:border-indigo-200 rounded-xl p-3.5 text-left transition-all cursor-pointer space-y-1 block focus:outline-none"
                      >
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-slate-800 text-xs truncate">
                            {sug.title}
                          </h5>
                          <span className="text-[9px] font-bold font-mono text-slate-450 bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase">
                            {sug.type === 'pros_cons' ? 'P/C' : sug.type === 'swot' ? 'SWOT' : 'Grid'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 line-clamp-1 leading-normal">
                          {sug.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* CORE LOADER DIALOG PANEL BACKDROP */}
      <AnimatePresence>
        {loading && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-6 z-50" id="global-loading-chamber">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-slate-100 text-center space-y-5"
            >
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
                <div className="absolute w-6 h-6 bg-indigo-50 border border-indigo-200 text-indigo-600 rounded-lg flex items-center justify-center scale-90">
                  <Sparkles className="w-3 h-3 text-indigo-650" />
                </div>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-800 text-base">Consulting The Tiebreaker</h4>
                <p className="text-xs text-slate-400 font-medium">Please wait while the AI analyzes the dilemma matrix</p>
              </div>

              <div className="h-10 flex items-center justify-center border-t border-slate-50 pt-3">
                <AnimatePresence mode="wait">
                  <motion.p 
                    key={loadingStep}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-xs font-mono font-bold text-indigo-600 tracking-tight"
                  >
                    {loadingQuips[loadingStep]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BOTTOM FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-3.5 px-6 shrink-0 z-20 text-center text-[10px] text-slate-400 font-medium font-mono">
        The Tiebreaker Decision Advisor Core — Made with ♥ for precision analytics. Weights are computed mathematically in-browser.
      </footer>

    </div>
  );
}
