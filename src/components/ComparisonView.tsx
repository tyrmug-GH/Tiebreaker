import React, { useState } from 'react';
import { ComparisonOption, ComparisonCriterion, ComparisonMatrixCell } from '../types';
import { Medal, Sparkles, Scale, Info, Plus, ChevronRight, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface ComparisonViewProps {
  options: ComparisonOption[];
  criteria: ComparisonCriterion[];
  matrix: ComparisonMatrixCell[];
  summary: string;
  recommendation: string;
  onUpdate: (data: { options: ComparisonOption[]; criteria: ComparisonCriterion[]; matrix: ComparisonMatrixCell[] }) => void;
}

export default function ComparisonView({
  options: initialOptions,
  criteria: initialCriteria,
  matrix: initialMatrix,
  summary,
  recommendation,
  onUpdate,
}: ComparisonViewProps) {
  const [options, setOptions] = useState<ComparisonOption[]>(initialOptions);
  const [criteria, setCriteria] = useState<ComparisonCriterion[]>(initialCriteria);
  const [matrix, setMatrix] = useState<ComparisonMatrixCell[]>(initialMatrix);
  
  // Selected cell for displaying AI reason
  const [activeCell, setActiveCell] = useState<{optionId: string, criterionId: string} | null>(
    initialMatrix.length > 0 ? { optionId: initialMatrix[0].optionId, criterionId: initialMatrix[0].criterionId } : null
  );

  const [newOptionName, setNewOptionName] = useState('');
  const [showAddOption, setShowAddOption] = useState(false);

  const [newCriterionName, setNewCriterionName] = useState('');
  const [newCriterionDesc, setNewCriterionDesc] = useState('');
  const [newCriterionWeight, setNewCriterionWeight] = useState(3);
  const [showAddCriterion, setShowAddCriterion] = useState(false);

  // Math calculation
  // Total possible score if all options got 5/5
  const totalWeightSum = criteria.reduce((sum, c) => sum + c.weight, 0);
  const maxPossiblePoints = totalWeightSum * 5;

  // Compute scores for each option
  const computeOptionStatistics = (optId: string) => {
    let scoreSum = 0;
    criteria.forEach(c => {
      const cell = matrix.find(cell => cell.optionId === optId && cell.criterionId === c.id);
      const score = cell ? cell.score : 3; // Default fallback score
      scoreSum += score * c.weight;
    });

    const percent = maxPossiblePoints > 0 ? Math.round((scoreSum / maxPossiblePoints) * 100) : 0;
    return { scoreSum, percent };
  };

  const optionStats = options.map(opt => ({
    ...opt,
    ...computeOptionStatistics(opt.id)
  }));

  // Identify Winner (highest percent score)
  const maxPercent = optionStats.length > 0 ? Math.max(...optionStats.map(o => o.percent)) : 0;
  const winners = optionStats.filter(o => o.percent === maxPercent && o.percent > 0);

  // Handles criterion weight slide updates
  const handleWeightChange = (criterionId: string, newWeight: number) => {
    const updatedCriteria = criteria.map(c => 
      c.id === criterionId ? { ...c, weight: newWeight } : c
    );
    setCriteria(updatedCriteria);
    onUpdate({ options, criteria: updatedCriteria, matrix });
  };

  // Add custom column option
  const handleAddOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOptionName.trim()) return;

    const optId = `opt-custom-${Date.now()}`;
    const newOpt: ComparisonOption = {
      id: optId,
      name: newOptionName.trim(),
      description: 'User-defined custom option'
    };

    // Build default matrix cells for new option
    const newCells: ComparisonMatrixCell[] = criteria.map(crit => ({
      optionId: optId,
      criterionId: crit.id,
      score: 3, // start neutral
      explanation: 'User-specified optional alternative. Neutral ranking.'
    }));

    const updatedOptions = [...options, newOpt];
    const updatedMatrix = [...matrix, ...newCells];

    setOptions(updatedOptions);
    setMatrix(updatedMatrix);
    setNewOptionName('');
    setShowAddOption(false);
    
    onUpdate({ options: updatedOptions, criteria, matrix: updatedMatrix });
  };

  // Add custom row criteria
  const handleAddCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCriterionName.trim()) return;

    const critId = `crit-custom-${Date.now()}`;
    const newCrit: ComparisonCriterion = {
      id: critId,
      name: newCriterionName.trim(),
      description: newCriterionDesc || 'Added criterion factor',
      weight: newCriterionWeight
    };

    // Build matrix entries for every option
    const newCells: ComparisonMatrixCell[] = options.map(opt => ({
      optionId: opt.id,
      criterionId: critId,
      score: 3, // neutral initial
      explanation: 'User established factor. Initial baseline ranking.'
    }));

    const updatedCriteria = [...criteria, newCrit];
    const updatedMatrix = [...matrix, ...newCells];

    setCriteria(updatedCriteria);
    setMatrix(updatedMatrix);
    setNewCriterionName('');
    setNewCriterionDesc('');
    setNewCriterionWeight(3);
    setShowAddCriterion(false);

    onUpdate({ options, criteria: updatedCriteria, matrix: updatedMatrix });
  };

  // Update cell score manually if desired
  const handleCellScoreChange = (optId: string, critId: string, newScore: number) => {
    const updatedMatrix = matrix.map(cell => 
      cell.optionId === optId && cell.criterionId === critId 
        ? { ...cell, score: newScore, explanation: cell.explanation + " *(Adjusted by user)*" }
        : cell
    );
    setMatrix(updatedMatrix);
    onUpdate({ options, criteria, matrix: updatedMatrix });
  };

  // Active cell detailed feedback
  const activeCellDetail = activeCell 
    ? matrix.find(cell => cell.optionId === activeCell.optionId && cell.criterionId === activeCell.criterionId)
    : null;
  const activeOption = activeCell ? options.find(o => o.id === activeCell.optionId) : null;
  const activeCriterion = activeCell ? criteria.find(c => c.id === activeCell.criterionId) : null;

  return (
    <div className="space-y-8" id="comparison-analysis-root">
      
      {/* Strategic Tiebreaker Verdict Dashboard */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6" id="comparison-dashboard">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">Tiebreaker Score Matrix</h3>
            <p className="text-2xl font-bold font-sans text-slate-800 tracking-tight mt-1">
              Multi-Criteria Outcome
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {winners.map(winner => (
              <div 
                key={winner.id}
                className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-2xs"
              >
                <Medal className="w-4 h-4 text-amber-500 fill-amber-300 animate-bounce" />
                Winner: {winner.name} ({winner.percent}%)
              </div>
            ))}
          </div>
        </div>

        {/* Option Scores Overview */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4" id="scores-strip">
          {optionStats.map(opt => {
            const isWinner = winners.some(w => w.id === opt.id);
            return (
              <div 
                key={opt.id}
                className={`p-4 rounded-xl border transition-all ${
                  isWinner 
                    ? 'border-indigo-200 bg-indigo-50/20 shadow-xs' 
                    : 'border-slate-100 bg-slate-50/50'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-xs text-slate-400 uppercase tracking-wider">Option Score</span>
                  {isWinner && (
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-100/60 px-2 py-0.5 rounded-full uppercase">
                      Top Choice
                    </span>
                  )}
                </div>
                <h4 className="font-extrabold text-slate-800 text-base mt-1 truncate">{opt.name}</h4>
                
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex-1 h-2.5 bg-slate-200/60 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${isWinner ? 'bg-indigo-600' : 'bg-slate-400'}`}
                      style={{ width: `${opt.percent}%` }}
                    />
                  </div>
                  <span className="font-mono text-sm font-bold text-slate-700">
                    {opt.percent}%
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-mono mt-1">
                  Weighted Score: {opt.scoreSum} / {maxPossiblePoints} pts
                </p>
              </div>
            );
          })}
        </div>

        {/* AI Insight and Strategy Panel */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 grid md:grid-cols-2 gap-5" id="ai-comparison-insights">
          <div>
            <div className="flex items-center gap-2 text-indigo-700 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              Comparative Overview
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-2">
              {summary}
            </p>
          </div>
          <div className="border-t md:border-t-0 md:border-l border-slate-200/60 pt-4 md:pt-0 md:pl-5">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
              <Scale className="w-4 h-4" />
              Recommendation Playbook
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-2">
              {recommendation}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid lg:grid-cols-12 gap-6" id="comparison-main-layout">
        
        {/* Left Side: Table Container (8 Cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-2xs" id="table-card">
          <div className="overflow-x-auto min-w-full">
            <table className="min-w-full divide-y divide-slate-100 text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/60">
                  <th className="p-4 text-xs font-bold font-mono text-slate-400 uppercase tracking-wider w-[220px]">
                    Evaluative Metrics
                  </th>
                  {options.map(opt => (
                    <th 
                      key={opt.id}
                      className="p-4 text-xs font-extrabold text-slate-700 text-center uppercase tracking-wider min-w-[130px]"
                    >
                      {opt.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {criteria.map((crit, idx) => {
                  return (
                    <tr key={crit.id} className="hover:bg-slate-50/40 transition-colors group">
                      {/* Metric Info Slider */}
                      <td className="p-4 space-y-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-800">{crit.name}</span>
                            <span 
                              className="text-slate-300 hover:text-slate-500 cursor-pointer"
                              title={crit.description}
                            >
                              <HelpCircle className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-1">{crit.description}</p>
                        </div>
                        
                        {/* Adjust Core Weight */}
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-[9px] font-mono text-slate-400">Weight:</span>
                          <input 
                            type="range"
                            min="1"
                            max="5"
                            value={crit.weight}
                            onChange={(e) => handleWeightChange(crit.id, Number(e.target.value))}
                            className="w-16 h-1 bg-slate-100 accent-indigo-600 rounded-lg cursor-pointer"
                          />
                          <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded-sm scale-90">
                            {crit.weight}
                          </span>
                        </div>
                      </td>

                      {/* Cell Values */}
                      {options.map(opt => {
                        const cell = matrix.find(c => c.optionId === opt.id && c.criterionId === crit.id);
                        const score = cell ? cell.score : 3;
                        const isSelected = activeCell?.optionId === opt.id && activeCell?.criterionId === crit.id;

                        // Background styles based on score value
                        let scaleBg = 'bg-slate-50 text-slate-500 border-slate-100';
                        if (score >= 5) scaleBg = 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20';
                        else if (score === 4) scaleBg = 'bg-teal-50 text-teal-700 border-teal-100';
                        else if (score === 2) scaleBg = 'bg-amber-50 text-amber-700 border-amber-100';
                        else if (score <= 1) scaleBg = 'bg-rose-50 text-rose-700 border-rose-100';

                        return (
                          <td key={opt.id} className="p-4 text-center">
                            <button
                              type="button"
                              onClick={() => setActiveCell({ optionId: opt.id, criterionId: crit.id })}
                              className={`mx-auto w-10 h-10 rounded-xl flex flex-col items-center justify-center font-bold font-mono border text-sm transition-all focus:outline-none cursor-pointer ${scaleBg} ${
                                isSelected ? 'ring-2 ring-indigo-600 ring-offset-2 scale-105 shadow-xs' : 'hover:scale-102 hover:shadow-2xs'
                              }`}
                            >
                              {score}
                              <span className="text-[7px] text-slate-400 block -mt-0.5">pts</span>
                            </button>

                            {/* Scoring Adjustment Overlay (Hover/Simple selector) */}
                            <div className="flex items-center justify-center gap-0.5 mt-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {[1, 2, 3, 4, 5].map(pt => (
                                <button
                                  key={pt}
                                  onClick={() => handleCellScoreChange(opt.id, crit.id, pt)}
                                  className={`w-4 h-4 rounded text-[8px] font-mono leading-none border flex items-center justify-center transition-all ${
                                    score === pt 
                                      ? 'bg-slate-800 text-white border-slate-800' 
                                      : 'bg-white text-slate-400 hover:bg-slate-100 border-slate-200'
                                  }`}
                                >
                                  {pt}
                                </button>
                              ))}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Core Table Modifiers Form toggler */}
          <div className="bg-slate-50/50 p-4 border-t border-slate-100 flex flex-wrap gap-3 items-center justify-between">
            <span className="text-xs text-slate-450">Customize options and custom criteria for your specific table matrix.</span>
            
            <div className="flex gap-2">
              <button
                onClick={() => { setShowAddOption(true); setShowAddCriterion(false); }}
                className="text-xs bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-semibold px-3 py-1.5 rounded-lg border border-indigo-100 cursor-pointer"
              >
                + Option Column
              </button>
              <button
                onClick={() => { setShowAddCriterion(true); setShowAddOption(false); }}
                className="text-xs bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-semibold px-3 py-1.5 rounded-lg border border-indigo-100 cursor-pointer"
              >
                + Criterion Row
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Explain Pane (4 Cols) */}
        <div className="lg:col-span-4 self-start bg-slate-50/50 border border-slate-100 p-5 rounded-2xl space-y-4" id="explain-pane">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Info className="w-4 h-4 text-indigo-600" />
            <h4 className="font-bold text-slate-800 text-sm">Rating Rationale</h4>
          </div>

          {activeCellDetail && activeOption && activeCriterion ? (
            <motion.div 
              key={`${activeCell?.optionId}-${activeCell?.criterionId}`}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-sm">
                  {activeCriterion.name}
                </span>
                <h5 className="font-bold text-slate-800 text-base mt-2">
                  Evaluating {activeOption.name}
                </h5>
                <p className="text-xs text-slate-500 mt-1">{activeOption.description}</p>
              </div>

              <div className="bg-white border border-slate-100 p-4 rounded-xl flex items-start gap-3">
                <span className="text-3xl font-extrabold font-mono text-indigo-600 bg-indigo-50 w-12 h-12 rounded-xl flex items-center justify-center p-2 border border-indigo-100">
                  {activeCellDetail.score}
                </span>
                <div className="space-y-0.5">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Cell Score</span>
                  <p className="text-xs font-bold text-slate-700">Weight Adjusted: {activeCellDetail.score * activeCriterion.weight} pts</p>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-400">Gemini Strategic Breakdown:</span>
                <p className="text-xs text-slate-600 leading-relaxed font-sans bg-white p-3 border border-slate-100 rounded-xl shadow-2xs">
                  {activeCellDetail.explanation}
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <span className="block text-xs">Click any scorecard badge inside the comparison matrix to read the intelligence breakdown!</span>
            </div>
          )}
        </div>
      </div>

      {/* Forms Drawer Overlays */}
      {showAddOption && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-4 z-50">
          <motion.form 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onSubmit={handleAddOption}
            className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-xl space-y-4 border border-slate-100"
          >
            <h5 className="font-bold text-slate-800 text-sm">Create New Alternative Option</h5>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-500">Option Name</span>
              <input 
                type="text" 
                value={newOptionName}
                onChange={(e) => setNewOptionName(e.target.value)}
                placeholder="e.g. Move to Austin"
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 outline-indigo-500"
                required
              />
            </label>
            <div className="flex justify-end gap-2 text-xs font-semibold pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddOption(false)}
                className="px-3.5 py-2 border border-slate-200 rounded-lg text-slate-500"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
              >
                Add Option
              </button>
            </div>
          </motion.form>
        </div>
      )}

      {showAddCriterion && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-4 z-50">
          <motion.form 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onSubmit={handleAddCriterion}
            className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-xl space-y-4 border border-slate-100"
          >
            <h5 className="font-bold text-slate-800 text-sm">Create New Evaluation Dimension</h5>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-500">Criteria Label</span>
              <input 
                type="text" 
                value={newCriterionName}
                onChange={(e) => setNewCriterionName(e.target.value)}
                placeholder="e.g. Budget impact, Learning curve"
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 outline-indigo-500"
                required
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-500">Brief Definition</span>
              <input 
                type="text" 
                value={newCriterionDesc}
                onChange={(e) => setNewCriterionDesc(e.target.value)}
                placeholder="How this influences the decision..."
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 outline-indigo-500"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-500">
                <span>Importance Weight</span>
                <span className="text-indigo-600">{newCriterionWeight}</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="5" 
                value={newCriterionWeight}
                onChange={(e) => setNewCriterionWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-150 accent-indigo-600 rounded-lg cursor-pointer"
              />
            </label>
            <div className="flex justify-end gap-2 text-xs font-semibold pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddCriterion(false)}
                className="px-3.5 py-2 border border-slate-200 rounded-lg text-slate-500"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
              >
                Add Criterion
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </div>
  );
}
