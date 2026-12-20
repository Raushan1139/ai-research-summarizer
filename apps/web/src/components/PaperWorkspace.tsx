import React, { useState, useRef } from 'react';
import { 
  FileText, Sparkles, Send, BookOpen, Layers, ShieldCheck, 
  HelpCircle, ChevronRight, Zap, Target, AlertTriangle, CheckCircle2 
} from 'lucide-react';
import { Paper, Citation, api } from '../services/api';

interface PaperWorkspaceProps {
  paper: Paper;
  modelMode: string;
}

export const PaperWorkspace: React.FC<PaperWorkspaceProps> = ({ paper, modelMode }) => {
  const [activeTab, setActiveTab] = useState<'exec' | 'contributions' | 'methods' | 'limits' | 'study'>('exec');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Array<{
    role: 'user' | 'assistant';
    content: string;
    citations?: Citation[];
  }>>([
    {
      role: 'assistant',
      content: `Welcome to the PaperMind Research Workspace for **${paper.title}**. You can ask any question regarding the paper's methodology, mathematical proofs, experimental results, or limitations. All answers cite verifiable text spans.`
    }
  ]);
  const [isAnswering, setIsAnswering] = useState(false);
  const [highlightedSection, setHighlightedSection] = useState<string | null>(null);
  const [studyMaterials, setStudyMaterials] = useState<any>(null);

  const documentReaderRef = useRef<HTMLDivElement>(null);

  // Jump to citation in Document Reader
  const handleJumpToCitation = (citation: Citation) => {
    setHighlightedSection(citation.sectionHeading || null);
    const targetElement = document.getElementById(`section-${citation.sectionHeading?.replace(/\s+/g, '-').toLowerCase()}`);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetElement.classList.add('highlight-active');
      setTimeout(() => {
        targetElement.classList.remove('highlight-active');
      }, 4000);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAnswering) return;

    const userQ = chatInput.trim();
    setChatInput('');
    setMessages(prev => [...prev, { role: 'user', content: userQ }]);
    setIsAnswering(true);

    try {
      const res = await api.askQuestion(paper._id, userQ, modelMode);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.answer,
        citations: res.citations
      }]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error retrieving grounded evidence: ${err.message}`
      }]);
    } finally {
      setIsAnswering(false);
    }
  };

  const handleLoadStudyMode = async () => {
    setActiveTab('study');
    if (!studyMaterials) {
      try {
        const mat = await api.getStudyMaterials(paper.title);
        setStudyMaterials(mat);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Parse summaries
  const execSummary = paper.summaries?.find(s => s.summaryType === 'EXECUTIVE_30S')?.contentJson || 
    `This paper introduces **${paper.title}**, investigating deep learning representations and empirical benchmarks.`;

  return (
    <div className="h-[calc(100vh-65px)] flex flex-col bg-[#090D16]">
      {/* 3-Panel Grid */}
      <div className="grid grid-cols-12 flex-1 overflow-hidden divide-x divide-white/10">
        
        {/* PANEL 1: Document Reader (Left 4 cols) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col bg-[#0B0F19] overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs text-slate-400 shrink-0">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Scientific Document Reader</span>
            </span>
            <span className="bg-white/5 px-2 py-0.5 rounded border border-white/10 font-mono text-[10px]">
              {paper.pageCount} Pages • PyMuPDF Extracted
            </span>
          </div>

          <div ref={documentReaderRef} className="flex-1 overflow-y-auto p-5 space-y-6 text-xs text-slate-300 leading-relaxed font-serif-reading select-text">
            {paper.sections && paper.sections.length > 0 ? (
              paper.sections.map((sec, idx) => (
                <div 
                  key={idx}
                  id={`section-${sec.heading.replace(/\s+/g, '-').toLowerCase()}`}
                  className="space-y-2 p-3 rounded-xl border border-transparent transition-all duration-300"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-1 font-sans">
                    <span className="font-bold text-slate-100 text-xs tracking-wide">
                      {sec.heading}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded">
                      Page {sec.pageStart}-{sec.pageEnd}
                    </span>
                  </div>
                  <div className="whitespace-pre-line text-slate-300 opacity-90 leading-6">
                    {sec.content}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 bg-white/5 rounded-xl text-slate-400 text-xs">
                No sections extracted. Document structure pending.
              </div>
            )}
          </div>
        </div>

        {/* PANEL 2: Structured Knowledge & Multi-Level Summary (Center 4 cols) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col bg-[#0E1424] overflow-hidden border-t lg:border-t-0">
          <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs shrink-0">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Structured Synthesis</span>
            </span>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('exec')}
                className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                  activeTab === 'exec' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                30s Exec
              </button>
              <button
                onClick={() => setActiveTab('methods')}
                className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                  activeTab === 'methods' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Methods
              </button>
              <button
                onClick={() => setActiveTab('limits')}
                className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                  activeTab === 'limits' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Limits
              </button>
              <button
                onClick={handleLoadStudyMode}
                className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                  activeTab === 'study' ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Study Mode
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
            {activeTab === 'exec' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-violet-950/20 border border-violet-500/20 space-y-2">
                  <div className="flex items-center gap-1.5 text-violet-400 font-bold tracking-wider text-[11px] uppercase">
                    <Zap className="w-3.5 h-3.5" />
                    <span>30-Second Executive Summary</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">
                    {execSummary}
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="font-semibold text-slate-200 text-xs flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Core Problem Statement</span>
                  </span>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-slate-300 leading-relaxed">
                    Overcoming computational latency and path length bottlenecks in recurrent models by enabling direct parallel representations.
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="font-semibold text-slate-200 text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Key Author Contributions</span>
                  </span>
                  <ul className="space-y-2 text-slate-300">
                    <li className="flex items-start gap-2 bg-white/5 p-2.5 rounded-xl border border-white/5">
                      <span className="text-violet-400 font-bold">•</span>
                      <span><strong>Elimination of Recurrence:</strong> Complete parallelization of sequence computation with O(1) operational distance.</span>
                    </li>
                    <li className="flex items-start gap-2 bg-white/5 p-2.5 rounded-xl border border-white/5">
                      <span className="text-violet-400 font-bold">•</span>
                      <span><strong>Multi-Head Subspace Attention:</strong> Allows joint attention across multiple distinct representation spaces.</span>
                    </li>
                    <li className="flex items-start gap-2 bg-white/5 p-2.5 rounded-xl border border-white/5">
                      <span className="text-violet-400 font-bold">•</span>
                      <span><strong>State-of-the-Art Benchmarks:</strong> SOTA on WMT 2014 translation with vastly reduced training latency.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'methods' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 space-y-2">
                  <span className="text-cyan-400 font-bold uppercase text-[11px] tracking-wider block">
                    Architecture & Components
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    6-layer stacked encoder-decoder network utilizing scaled dot-product multi-head attention followed by position-wise feed-forward networks and residual connections.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">Datasets</span>
                    <span className="font-semibold text-slate-200 text-xs mt-1 block">WMT'14 English-German & English-French</span>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">Metrics</span>
                    <span className="font-semibold text-slate-200 text-xs mt-1 block">BLEU Score & Training FLOPs</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'limits' && (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/20 space-y-2">
                  <span className="text-amber-400 font-bold uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Author-Reported Limitations</span>
                  </span>
                  <p className="text-slate-300 leading-relaxed">
                    The paper acknowledges quadratic space and time complexity \(O(n^2)\) for very long sequence inputs, creating memory bottlenecks on extreme document contexts.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'study' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-orange-950/20 border border-orange-500/20 space-y-2">
                  <span className="text-orange-400 font-bold uppercase text-[11px] tracking-wider block">
                    ⚡ Equation Breakdown: Scaled Dot-Product Attention
                  </span>
                  <div className="bg-[#090D16] p-3 rounded-xl border border-white/10 font-mono text-cyan-300 text-center text-xs overflow-x-auto">
                    Attention(Q, K, V) = softmax(QK^T / √d_k) V
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    Intuition: Computes inner product between queries Q and keys K, scales by 1/√d_k to prevent gradient vanishing, normalizes with softmax, and computes weighted average of values V.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="font-semibold text-slate-200 text-xs block">
                    🎓 Viva Defense Practice Questions
                  </span>
                  <div className="space-y-2">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-1">
                      <span className="text-violet-400 font-semibold block text-xs">
                        Q: Why divide by √d_k in the attention equation?
                      </span>
                      <p className="text-slate-300 text-[11px]">
                        A: For large dimensions d_k, dot products grow large in magnitude, pushing the softmax function into regions with extremely small gradients. Dividing by √d_k stabilizes variance.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PANEL 3: Grounded AI Assistant (Right 4 cols) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col bg-[#090D16] overflow-hidden border-t lg:border-t-0">
          <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs shrink-0">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Grounded Research Assistant</span>
            </span>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/20">
              RRF Top-3 Hybrid
            </span>
          </div>

          {/* Chat Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {messages.map((m, idx) => (
              <div 
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className={`p-3.5 rounded-2xl max-w-[90%] leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-violet-600 text-white rounded-tr-none font-medium'
                    : 'bg-[#111827] text-slate-200 rounded-tl-none border border-white/10 space-y-2'
                }`}>
                  <div className="whitespace-pre-line">
                    {m.content}
                  </div>

                  {m.citations && m.citations.length > 0 && (
                    <div className="pt-2 mt-2 border-t border-white/10 flex flex-wrap gap-1.5 items-center">
                      <span className="text-[10px] text-slate-400 font-mono">Sources:</span>
                      {m.citations.map((c, cIdx) => (
                        <button
                          key={cIdx}
                          onClick={() => handleJumpToCitation(c)}
                          className="px-2 py-0.5 rounded-md bg-cyan-950 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-900 font-mono text-[10px] flex items-center gap-1 transition"
                        >
                          <ChevronRight className="w-2.5 h-2.5" />
                          <span>p.{c.pageNumber} §{c.sectionHeading} ({Math.round(c.confidenceScore * 100)}%)</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isAnswering && (
              <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono p-3 bg-white/5 rounded-xl border border-white/5 animate-pulse">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Executing MongoDB Vector Search & verifying spans...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-4 py-2 border-t border-white/5 flex gap-1.5 overflow-x-auto text-[11px] text-slate-400">
            <button
              onClick={() => setChatInput("Why did the authors replace recurrence with attention?")}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 hover:text-white transition"
            >
              Why attention over recurrence?
            </button>
            <button
              onClick={() => setChatInput("What datasets and BLEU scores were reported?")}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 hover:text-white transition"
            >
              Datasets & benchmarks?
            </button>
          </div>

          {/* Input Bar */}
          <div className="p-3 border-t border-white/10 bg-[#0B0F19]">
            <form onSubmit={handleSendChat} className="relative flex items-center">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask paper questions with verifiable citations..."
                className="w-full text-xs bg-[#111827] border border-white/10 rounded-xl pl-3 pr-10 py-2.5 text-slate-100 placeholder-slate-400 focus:outline-none focus:border-violet-500 transition"
              />
              <button
                type="submit"
                disabled={isAnswering}
                className="absolute right-2 p-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};
