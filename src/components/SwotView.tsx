import React, { useState } from 'react';
import { SwotItem } from '../types';
import { Sparkles, ShieldCheck, Zap, TrendingUp, AlertTriangle, Lightbulb, PlayCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SwotViewProps {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
  summary: string;
  recommendation: string;
}

export default function SwotView({
  strengths,
  weaknesses,
  opportunities,
  threats,
  summary,
  recommendation,
}: SwotViewProps) {
  const [selectedItem, setSelectedItem] = useState<SwotItem & { category: string } | null>(
    strengths.length > 0 
      ? { ...strengths[0], category: 'Strength' } 
      : null
  );

  const [activeTab, setActiveTab ] = useState<'grid' | 'playbook'>('grid');
  
  // Custom prioritizing checklist matches
  const [checkedPriorities, setCheckedPriorities] = useState<Record<string, boolean>>({});

  const togglePriority = (id: string) => {
    setCheckedPriorities(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const renderSwotQuadrant = (
    title: string, 
    items: SwotItem[], 
    category: 'Strength' | 'Weakness' | 'Opportunity' | 'Threat',
    colorClasses: { bg: string; border: string; text: string; accent: string; badge: string; icon: any }
  ) => {
    const Icon = colorClasses.icon;

    return (
      <div className={`p-5 rounded-2xl border ${colorClasses.bg} ${colorClasses.border} space-y-3 shadow-2xs`}>
        <div className="flex items-center justify-between border-b pb-2.5 border-slate-100">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg ${colorClasses.accent} text-white`}>
              <Icon className="w-4 h-4" />
            </div>
            <h4 className={`font-bold text-slate-800 text-sm`}>{title}</h4>
          </div>
          <span className={`text-2xs font-bold font-mono px-2 py-0.5 rounded-full ${colorClasses.badge}`}>
            {items.length} aspects
          </span>
        </div>

        <ul className="space-y-2.5">
          {items.map(item => {
            const isSelected = selectedItem?.id === item.id;
            const isPriority = checkedPriorities[item.id];

            return (
              <li 
                key={item.id}
                onClick={() => setSelectedItem({ ...item, category })}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer group ${
                  isSelected 
                    ? 'bg-white border-slate-400 shadow-xs ring-1 ring-slate-450' 
                    : 'bg-white/70 hover:bg-white border-slate-100 shadow-2xs'
                }`}
              >
                <div className="flex items-start gap-2 justify-between">
                  <div className="flex-1">
                    <h5 className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                      {item.title}
                    </h5>
                    <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5 leading-normal">
                      {item.description}
                    </p>
                  </div>
                  
                  {/* Priority click marker */}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); togglePriority(item.id); }}
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all ${
                      isPriority 
                        ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                        : 'bg-slate-50 text-slate-400 border border-slate-100 opacity-30 hover:opacity-100'
                    }`}
                  >
                    {isPriority ? '★ Priority' : '☆ High'}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-50 text-[9px] font-mono font-semibold text-slate-400">
                  <span>Significance:</span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map(v => (
                      <span 
                        key={v} 
                        className={`w-2.5 h-1 rounded-sm ${
                          v <= item.severityOrPotential 
                            ? isPriority ? 'bg-amber-400' : 'bg-indigo-500' 
                            : 'bg-slate-100'
                        }`} 
                      />
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  return (
    <div className="space-y-8" id="swot-analysis-root">
      
      {/* Strategic SWOT summary bar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6" id="swot-dashboard">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">Tiebreaker Strategic Grid</h3>
            <p className="text-2xl font-bold font-sans text-slate-800 tracking-tight mt-1">
              Internal & External SWOT
            </p>
          </div>

          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab('grid')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'grid' 
                  ? 'bg-white text-slate-800 shadow-2xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Four-Quadrant Grid
            </button>
            <button
              onClick={() => setActiveTab('playbook')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'playbook' 
                  ? 'bg-white text-slate-800 shadow-2xs' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Action Playbook
            </button>
          </div>
        </div>

        {/* AI Insight summaries */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 grid md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center gap-2 text-indigo-700 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              SWOT Environmental Summary
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-2">
              {summary}
            </p>
          </div>
          <div className="border-t md:border-t-0 md:border-l border-slate-200/60 pt-4 md:pt-0 md:pl-5">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
              <Lightbulb className="w-4 h-4" />
              Strategic Leverage Playbook
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-2">
              {recommendation}
            </p>
          </div>
        </div>
      </div>

      {activeTab === 'grid' ? (
        <div className="grid lg:grid-cols-12 gap-6" id="swot-tab-grid">
          {/* S, W, O, T Tiles Grid (8 Cols) */}
          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4" id="quadrants-grid">
            {renderSwotQuadrant(
              "Strengths (Helpful / Internal)", 
              strengths, 
              'Strength',
              { 
                bg: 'bg-emerald-50/10', 
                border: 'border-emerald-100/50', 
                text: 'text-emerald-700', 
                accent: 'bg-emerald-500', 
                badge: 'bg-emerald-50 text-emerald-700',
                icon: ShieldCheck
              }
            )}
            
            {renderSwotQuadrant(
              "Weaknesses (Harmful / Internal)", 
              weaknesses, 
              'Weakness',
              { 
                bg: 'bg-amber-50/10', 
                border: 'border-amber-100/50', 
                text: 'text-amber-750', 
                accent: 'bg-amber-500', 
                badge: 'bg-amber-50 text-amber-700',
                icon: AlertTriangle
              }
            )}

            {renderSwotQuadrant(
              "Opportunities (Helpful / External)", 
              opportunities, 
              'Opportunity',
              { 
                bg: 'bg-sky-50/10', 
                border: 'border-sky-100/50', 
                text: 'text-sky-700', 
                accent: 'bg-sky-500', 
                badge: 'bg-sky-50 text-sky-700',
                icon: TrendingUp
              }
            )}

            {renderSwotQuadrant(
              "Threats (Harmful / External)", 
              threats, 
              'Threat',
              { 
                bg: 'bg-rose-50/10', 
                border: 'border-rose-100/50', 
                text: 'text-rose-700', 
                accent: 'bg-rose-500', 
                badge: 'bg-rose-50 text-rose-700',
                icon: Zap
              }
            )}
          </div>

          {/* Expanded Factor Advisory Pane (4 Cols) */}
          <div className="lg:col-span-4 self-start bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4" id="details-panel">
            <div className="flex items-center gap-2 border-b border-indigo-100 pb-3">
              <Info className="w-4 h-4 text-indigo-600" />
              <h4 className="font-bold text-slate-800 text-sm">Tactical Lever Detail</h4>
            </div>

            {selectedItem ? (
              <motion.div 
                key={selectedItem.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 bg-slate-150 px-2 py-0.5 rounded-sm">
                    {selectedItem.category} Element
                  </span>
                  <h5 className="font-extrabold text-slate-800 text-base mt-2">
                    {selectedItem.title}
                  </h5>
                  <p className="text-xs text-slate-500 mt-1">{selectedItem.description}</p>
                </div>

                <div className="p-4 rounded-xl flex items-center justify-between border bg-white shadow-2xs">
                  <span className="text-xs font-semibold text-slate-400">Critical Priority:</span>
                  <button
                    onClick={() => togglePriority(selectedItem.id)}
                    className={`text-xs font-bold px-3 py-1 rounded-lg border transition-all ${
                      checkedPriorities[selectedItem.id]
                        ? 'bg-amber-100 border-amber-300 text-amber-800'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {checkedPriorities[selectedItem.id] ? '★ Marked Priority' : '☆ Mark Priority'}
                  </button>
                </div>

                {selectedItem.actionableStep && (
                  <div className="bg-indigo-50/40 p-4 border border-indigo-100/50 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs uppercase tracking-wide">
                      <PlayCircle className="w-4 h-4" />
                      Actionable Tactical Directive:
                    </div>
                    <p className="text-xs text-indigo-950 font-medium leading-relaxed font-sans">
                      {selectedItem.actionableStep}
                    </p>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <span className="block text-xs">Click any SWOT aspect card inside the quadrants to evaluate tactical next steps.</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Unified Action Playbook View */
        <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-6 space-y-6" id="swot-tab-playbook">
          <div className="border-b border-slate-200 pb-3">
            <h4 className="font-extrabold text-slate-800 tracking-tight text-lg">Integrated Tactical Advisory</h4>
            <p className="text-xs text-slate-500">Every facet structured by risk mitigation and resource advantage optimization.</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6" id="tactical-advisory-columns">
            <div className="space-y-4">
              <h5 className="font-bold text-sm text-emerald-700 border-b pb-1">Strengthen & Exploit (Internal Advantages)</h5>
              <div className="space-y-3">
                {strengths.map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-xl border border-emerald-50">
                    <h6 className="text-xs font-bold text-slate-800">{item.title}</h6>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100/80 bg-slate-50/50 -m-4 p-3 rounded-b-xl text-xs font-medium text-slate-600">
                      <span className="font-bold text-indigo-600 block text-[10px] uppercase font-mono tracking-wide">Leverage Tactic</span>
                      {item.actionableStep}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h5 className="font-bold text-sm text-amber-700 border-b pb-1">Mitigate & Restructure (Internal Vulnerabilities)</h5>
              <div className="space-y-3">
                {weaknesses.map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-xl border border-amber-50">
                    <h6 className="text-xs font-bold text-slate-800">{item.title}</h6>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100/80 bg-slate-50/50 -m-4 p-3 rounded-b-xl text-xs font-medium text-slate-600">
                      <span className="font-bold text-rose-500 block text-[10px] uppercase font-mono tracking-wide">Mitigation Tactic</span>
                      {item.actionableStep}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h5 className="font-bold text-sm text-sky-700 border-b pb-1">Pursue & Capitalize (External Prospects)</h5>
              <div className="space-y-3">
                {opportunities.map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-xl border border-sky-50">
                    <h6 className="text-xs font-bold text-slate-800">{item.title}</h6>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100/80 bg-slate-50/50 -m-4 p-3 rounded-b-xl text-xs font-medium text-slate-600">
                      <span className="font-bold text-indigo-650 block text-[10px] uppercase font-mono tracking-wide">Exploitation Tactic</span>
                      {item.actionableStep}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h5 className="font-bold text-sm text-rose-700 border-b pb-1">Neutralize & Safeguard (External Risk)</h5>
              <div className="space-y-3">
                {threats.map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-xl border border-rose-50">
                    <h6 className="text-xs font-bold text-slate-800">{item.title}</h6>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100/80 bg-slate-50/50 -m-4 p-3 rounded-b-xl text-xs font-medium text-slate-600">
                      <span className="font-bold text-rose-600 block text-[10px] uppercase font-mono tracking-wide">Defensive Tactic</span>
                      {item.actionableStep}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
