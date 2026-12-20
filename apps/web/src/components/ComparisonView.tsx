import React, { useState } from 'react';
import { GitFork, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import { Paper, api } from '../services/api';

interface ComparisonViewProps {
  papers: Paper[];
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ papers }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    papers.slice(0, 2).map(p => p._id)
  );
  const [report, setReport] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    if (selectedIds.length < 2) return;
    setIsLoading(true);
    try {
      const res = await api.comparePapers(selectedIds);
      setReport(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <GitFork className="w-6 h-6 text-violet-400" />
            <span>Multi-Paper Comparison Engine</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate an evidence-backed comparative matrix across methodologies, datasets, benchmarks, and author limitations.
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={selectedIds.length < 2 || isLoading}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition shadow-lg shadow-violet-600/30 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isLoading ? 'Synthesizing Matrix...' : `Compare ${selectedIds.length} Selected Papers`}</span>
        </button>
      </div>

      {/* Select Papers */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300">Select at least 2 papers from your library:</span>
        <div className="flex flex-wrap gap-2">
          {papers.map(p => {
            const isSel = selectedIds.includes(p._id);
            return (
              <button
                key={p._id}
                onClick={() => toggleSelect(p._id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center gap-2 ${
                  isSel
                    ? 'bg-violet-600/20 border-violet-500 text-white'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <div className={`w-3.5 h-3.5 rounded flex items-center justify-center ${isSel ? 'bg-violet-600 text-white' : 'border border-slate-500'}`}>
                  {isSel && <CheckCircle2 className="w-3 h-3" />}
                </div>
                <span>{p.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Matrix Display */}
      {report && (
        <div className="space-y-6">
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#111827]">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-white/5 border-b border-white/10 text-slate-200 uppercase font-mono text-[10px] tracking-wider">
                <tr>
                  <th className="p-4 w-48">Paper Title</th>
                  <th className="p-4">Proposed Method</th>
                  <th className="p-4">Datasets Evaluated</th>
                  <th className="p-4">Reported Metrics</th>
                  <th className="p-4">Acknowledged Limitations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {report.matrix.map((row: any, idx: number) => (
                  <tr key={idx} className="hover:bg-white/5 transition">
                    <td className="p-4 font-semibold text-slate-100">{row.paperTitle}</td>
                    <td className="p-4 text-violet-300">{row.proposedMethod}</td>
                    <td className="p-4">{Array.isArray(row.datasets) ? row.datasets.join(", ") : row.datasets}</td>
                    <td className="p-4 text-cyan-300 font-mono">{row.metricsAndResults}</td>
                    <td className="p-4 text-amber-300/90">{row.limitations}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Narrative Synthesis */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-violet-950/20 to-cyan-950/20 border border-white/10 space-y-3">
            <h3 className="font-bold text-white text-sm">Synthesis of Related Work</h3>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
              {report.synthesisMd}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
