import React, { useState, useEffect } from 'react';
import { Lightbulb, ShieldAlert, CheckCircle2, FlaskConical, ArrowRight } from 'lucide-react';
import { Paper, api } from '../services/api';

interface GapExplorerViewProps {
  papers: Paper[];
}

export const GapExplorerView: React.FC<GapExplorerViewProps> = ({ papers }) => {
  const [gaps, setGaps] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function loadGaps() {
      if (papers.length === 0) return;
      setIsLoading(true);
      try {
        const res = await api.getLiteratureGaps(papers.map(p => p._id));
        setGaps(res);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadGaps();
  }, [papers]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <div className="border-b border-white/10 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono mb-2">
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Evidence-Based Hypothesis Formulation</span>
        </div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-amber-400" />
          <span>Research Gap & Literature Explorer</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
          Synthesizes underexplored operational conditions, conflicting reported results, and shared author limitations across your research collection.
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-xs text-cyan-400 font-mono animate-pulse">
          Evaluating collective paper limitations and finding underexplored matrices...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {gaps.map((gap, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#111827] border border-white/10 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase">
                    {gap.evidenceType}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Confidence: <strong className="text-slate-200">{gap.confidence}</strong>
                  </span>
                </div>

                <h3 className="text-base font-bold text-white">
                  {gap.topic}
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/5">
                  {gap.hypothesis}
                </p>

                {gap.supportingPapers && gap.supportingPapers.length > 0 && (
                  <div className="space-y-1 text-xs">
                    <span className="text-[11px] font-semibold text-slate-400">Supporting Evidence:</span>
                    <ul className="space-y-1 text-slate-300 text-[11px]">
                      {gap.supportingPapers.map((sp: any, spIdx: number) => (
                        <li key={spIdx} className="flex items-start gap-1.5">
                          <span className="text-amber-400">•</span>
                          <span><strong>{sp.paperTitle}:</strong> "{sp.quote}"</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-cyan-400 font-mono">
                <span>Validation: {gap.suggestedValidation}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
