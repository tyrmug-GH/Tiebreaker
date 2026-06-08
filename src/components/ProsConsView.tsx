import React, { useState } from 'react';
import { ProConItem } from '../types';
import { Plus, Trash2, ShieldAlert, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProsConsViewProps {
  initialItems: ProConItem[];
  summary: string;
  recommendation: string;
  onUpdateItems: (items: ProConItem[]) => void;
}

export default function ProsConsView({
  initialItems,
  summary,
  recommendation,
  onUpdateItems,
}: ProsConsViewProps) {
  const [items, setItems] = useState<ProConItem[]>(initialItems);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'pro' | 'con'>('pro');
  const [newCategory, setNewCategory] = useState('Personal');
  const [newWeight, setNewWeight] = useState(3);
  const [showAddForm, setShowAddForm] = useState(false);

  // Sync state upward when modified
  const updateLocalAndParent = (updated: ProConItem[]) => {
    setItems(updated);
    onUpdateItems(updated);
  };

  const handleWeightChange = (id: string, newW: number) => {
    const updated = items.map(item => 
      item.id === id ? { ...item, weight: newW } : item
    );
    updateLocalAndParent(updated);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem: ProConItem = {
      id: `custom-${Date.now()}`,
      type: newType,
      title: newTitle.trim(),
      description: 'Custom added point by user',
      category: newCategory || 'General',
      weight: newWeight,
    };

    const updated = [...items, newItem];
    updateLocalAndParent(updated);
    
    // Reset Form
    setNewTitle('');
    setNewWeight(3);
    setShowAddForm(false);
  };

  const handleDeleteItem = (id: string) => {
    const updated = items.filter(item => item.id !== id);
    updateLocalAndParent(updated);
  };

  const pros = items.filter(item => item.type === 'pro');
  const cons = items.filter(item => item.type === 'con');

  // Calculate Weighted score
  // Pros weight sum vs Cons weight sum
  const sumPros = pros.reduce((acc, curr) => acc + curr.weight, 0);
  const sumCons = cons.reduce((acc, curr) => acc + curr.weight, 0);
  const total = sumPros + sumCons;
  
  const proPercentage = total > 0 ? Math.round((sumPros / total) * 100) : 50;
  const conPercentage = total > 0 ? Math.round((sumCons / total) * 100) : 50;

  // Decide verdict color & message based on weights
  let scoreVerdict = 'Perfect Tie';
  let verdictColor = 'text-gray-500 bg-gray-50 border-gray-200';
  let badgeColor = 'bg-gray-400';
  let recommendationSummary = 'The weights are exactly balanced. Adjust the slider weights to see which factors matter most to you.';

  if (proPercentage > 65) {
    scoreVerdict = 'Strong Go-Ahead';
    verdictColor = 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400';
    badgeColor = 'bg-emerald-500';
    recommendationSummary = 'Multiple critical factors strongly align in favor. We advise moving forward with confidence.';
  } else if (proPercentage > 52) {
    scoreVerdict = 'Lean Forward (Go)';
    verdictColor = 'text-teal-700 bg-teal-50 border-teal-200 dark:bg-teal-950/20 dark:border-teal-900/30 dark:text-teal-400';
    badgeColor = 'bg-teal-500';
    recommendationSummary = 'The decision leans positively. The advantages slightly outweigh the challenges.';
  } else if (conPercentage > 65) {
    scoreVerdict = 'Caution: Major Headwinds';
    verdictColor = 'text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400';
    badgeColor = 'bg-rose-500';
    recommendationSummary = 'Considerable drawbacks detected. Moving forward represents substantial risk; mitigation is required.';
  } else if (conPercentage > 52) {
    scoreVerdict = 'Slight Hold (Lean No)';
    verdictColor = 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400';
    badgeColor = 'bg-amber-500';
    recommendationSummary = 'The negatives outweigh the positives marginally. Look for ways to reduce standard con-factors before proceeding.';
  }

  return (
    <div className="space-y-8" id="pros-cons-analysis-root">
      
      {/* Weighted Score Gauge & Dynamic Verdict Card */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6" id="verdict-dashboard">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">Tiebreaker Score Engine</h3>
            <p className="text-2xl font-bold font-sans text-slate-800 tracking-tight mt-1 flex items-center gap-2">
              Weighted Decision Index
              <span className="text-xs bg-indigo-50 text-indigo-600 font-medium px-2 py-0.5 rounded-full dark:bg-indigo-950/30 dark:text-indigo-400">
                Live Calculated
              </span>
            </p>
          </div>
          <div className={`px-4 py-2 border rounded-xl text-sm font-bold flex items-center gap-2 shadow-2xs ${verdictColor}`} id="verdict-status-badge">
            <span className={`w-2.5 h-2.5 rounded-full ${badgeColor} animate-pulse`} />
            {scoreVerdict}
          </div>
        </div>

        {/* Dynamic bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold text-slate-500 font-mono">
            <span>PROS WEIGHT: {sumPros} ({proPercentage}%)</span>
            <span>CONS WEIGHT: {sumCons} ({conPercentage}%)</span>
          </div>
          <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex" id="weighted-progress-bar">
            <motion.div 
              className="bg-emerald-500 h-full"
              animate={{ width: `${proPercentage}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
            <motion.div 
              className="bg-rose-500 h-full"
              animate={{ width: `${conPercentage}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
          <p className="text-xs text-slate-400 italic">
            * Drag the slider handles below to increase or reduce the real-life weight of each factor.
          </p>
        </div>

        {/* AI Insight Box */}
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 grid md:grid-cols-2 gap-5" id="ai-insights-box">
          <div>
            <div className="flex items-center gap-2 text-indigo-700 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              AI Dilemma Context
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-2 font-sans">
              {summary}
            </p>
          </div>
          <div className="border-t md:border-t-0 md:border-l border-slate-200/60 pt-4 md:pt-0 md:pl-5">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
              <ShieldAlert className="w-4 h-4" />
              Strategic Advisory
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-2 font-sans">
              {recommendation || recommendationSummary}
            </p>
          </div>
        </div>
      </div>

      {/* Two Columns Grid */}
      <div className="grid md:grid-cols-2 gap-6" id="columns-layout">
        {/* PROS COLUMN */}
        <div className="bg-slate-50/50 border border-emerald-100/50 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-100/60 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-6 bg-emerald-500 rounded-full" />
              <h4 className="font-bold text-slate-800">Pros (Advantages)</h4>
            </div>
            <span className="bg-emerald-100/60 text-emerald-800 font-semibold px-2 py-0.5 text-xs rounded-full">
              {pros.length} Items
            </span>
          </div>

          <div className="space-y-4 min-h-[150px]">
            {pros.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400 space-y-2">
                <AlertCircle className="w-8 h-8 opacity-40 text-emerald-500" />
                <span className="text-xs">No active Pros. Add one below!</span>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {pros.map(item => (
                  <motion.div
                    key={item.id}
                    layoutId={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white border border-emerald-50/60 hover:border-emerald-100 rounded-xl p-4 shadow-2xs space-y-3 relative group"
                  >
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="absolute top-4 right-4 text-slate-300 hover:text-rose-500 transition-colors p-1 rounded-lg hover:bg-slate-50"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="pr-8 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xs uppercase font-semibold font-mono px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100/50 rounded-md">
                          {item.category}
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-800 mt-1">{item.title}</h5>
                      <p className="text-xs text-slate-500 leading-normal">{item.description}</p>
                    </div>

                    <div className="border-t border-slate-100/65 pt-3 flex items-center justify-between gap-4">
                      <div className="flex-1 flex items-center gap-3">
                        <span className="text-xs font-semibold text-slate-400 font-mono">Weight:</span>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          value={item.weight}
                          onChange={(e) => handleWeightChange(item.id, Number(e.target.value))}
                          className="flex-1 h-1.5 bg-slate-100 accent-emerald-500 rounded-lg cursor-pointer"
                        />
                      </div>
                      <span className="text-xs font-bold font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {item.weight} / 5
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* CONS COLUMN */}
        <div className="bg-slate-50/50 border border-rose-100/50 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-rose-100/60 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-6 bg-rose-500 rounded-full" />
              <h4 className="font-bold text-slate-800">Cons (Drawbacks)</h4>
            </div>
            <span className="bg-rose-100/60 text-rose-850 font-semibold px-2 py-0.5 text-xs rounded-full">
              {cons.length} Items
            </span>
          </div>

          <div className="space-y-4 min-h-[150px]">
            {cons.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400 space-y-2">
                <AlertCircle className="w-8 h-8 opacity-40 text-rose-500" />
                <span className="text-xs">No active Cons. Add one below!</span>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {cons.map(item => (
                  <motion.div
                    key={item.id}
                    layoutId={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white border border-rose-50/60 hover:border-rose-100 rounded-xl p-4 shadow-2xs space-y-3 relative group"
                  >
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="absolute top-4 right-4 text-slate-300 hover:text-rose-500 transition-colors p-1 rounded-lg hover:bg-slate-50"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="pr-8 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xs uppercase font-semibold font-mono px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100/50 rounded-md">
                          {item.category}
                        </span>
                      </div>
                      <h5 className="font-bold text-slate-800 mt-1">{item.title}</h5>
                      <p className="text-xs text-slate-500 leading-normal">{item.description}</p>
                    </div>

                    <div className="border-t border-slate-100/65 pt-3 flex items-center justify-between gap-4">
                      <div className="flex-1 flex items-center gap-3">
                        <span className="text-xs font-semibold text-slate-400 font-mono">Weight:</span>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          value={item.weight}
                          onChange={(e) => handleWeightChange(item.id, Number(e.target.value))}
                          className="flex-1 h-1.5 bg-slate-100 accent-rose-500 rounded-lg cursor-pointer"
                        />
                      </div>
                      <span className="text-xs font-bold font-mono text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                        {item.weight} / 5
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {/* Button to toggle Form */}
      <div className="flex justify-center" id="custom-point-trigger">
        {!showAddForm ? (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm px-5 py-2.5 rounded-xl shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Custom Factor
          </button>
        ) : (
          <form 
            onSubmit={handleAddItem}
            className="w-full max-w-xl bg-white border border-slate-200 p-5 rounded-2xl shadow-md space-y-4"
          >
            <h5 className="font-bold text-slate-800 text-sm">Add Custom Parameter</h5>
            
            <div className="grid grid-cols-2 gap-3">
              <label className="col-span-2 block space-y-1">
                <span className="text-xs font-semibold text-slate-500">Title</span>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Higher commute time of 40 mins..."
                  className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 outline-indigo-500"
                  required
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-500">Type</span>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as 'pro' | 'con')}
                  className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 outline-indigo-500"
                >
                  <option value="pro">Pro (Advantage)</option>
                  <option value="con">Con (Drawback)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-500">Category Tag</span>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. Time, Financial, Stress"
                  className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 outline-indigo-500"
                />
              </label>

              <label className="col-span-2 block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span>How heavy is this impact?</span>
                  <span className="text-indigo-600 font-bold">{newWeight} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={newWeight}
                  onChange={(e) => setNewWeight(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 accent-indigo-600 rounded-lg cursor-pointer"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-200 text-slate-500 text-sm font-semibold rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg"
              >
                Insert Factor
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
