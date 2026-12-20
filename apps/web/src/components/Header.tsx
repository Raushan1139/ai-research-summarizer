import React from 'react';
import { BookOpen, Cpu, Layers, GitFork, Lightbulb, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentView: 'dashboard' | 'workspace' | 'compare' | 'gaps' | 'graph';
  setCurrentView: (view: 'dashboard' | 'workspace' | 'compare' | 'gaps' | 'graph') => void;
  modelMode: string;
  setModelMode: (mode: string) => void;
  selectedPaperTitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  modelMode,
  setModelMode,
  selectedPaperTitle
}) => {
  return (
    <header className="border-b border-white/10 bg-[#0B0F19]/90 backdrop-blur-md sticky top-0 z-50 px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Brand & Active Document */}
      <div className="flex items-center space-x-4">
        <div 
          onClick={() => setCurrentView('dashboard')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-400 p-[1px] shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#090D16] rounded-[11px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-white text-base">PaperMind AI</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 font-semibold">
                MongoDB Vector
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Intelligent Research Understanding Platform</p>
          </div>
        </div>

        {selectedPaperTitle && currentView === 'workspace' && (
          <div className="hidden lg:flex items-center space-x-2 pl-4 border-l border-white/10 text-xs">
            <span className="text-slate-400">Document:</span>
            <span className="font-medium text-slate-200 truncate max-w-xs bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
              {selectedPaperTitle}
            </span>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <nav className="flex items-center space-x-1 bg-white/5 p-1 rounded-xl border border-white/10 text-xs font-medium">
        <button
          onClick={() => setCurrentView('dashboard')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
            currentView === 'dashboard'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Library</span>
        </button>

        <button
          onClick={() => setCurrentView('workspace')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
            currentView === 'workspace'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>3-Panel Workspace</span>
        </button>

        <button
          onClick={() => setCurrentView('compare')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
            currentView === 'compare'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <GitFork className="w-3.5 h-3.5" />
          <span>Comparison Matrix</span>
        </button>

        <button
          onClick={() => setCurrentView('gaps')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
            currentView === 'gaps'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Gap Hypotheses</span>
        </button>
      </nav>

      {/* Model Router Controls */}
      <div className="flex items-center space-x-2 text-xs">
        <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-0.5">
          <button
            onClick={() => setModelMode('auto')}
            className={`px-2.5 py-1 rounded-md transition ${
              modelMode === 'auto'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Hybrid Router
          </button>
          <button
            onClick={() => setModelMode('local_ollama')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              modelMode === 'local_ollama'
                ? 'bg-emerald-600 text-white font-medium shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3 h-3" />
            <span>Air-Gapped Ollama</span>
          </button>
        </div>
      </div>
    </header>
  );
};
