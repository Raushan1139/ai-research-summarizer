import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, Clock, Sparkles, AlertCircle, ArrowRight, BookOpen } from 'lucide-react';
import { Paper } from '../services/api';

interface DashboardProps {
  papers: Paper[];
  onUpload: (file: File) => Promise<void>;
  onSelectPaper: (paper: Paper) => void;
  onLoadBenchmark: () => Promise<void>;
  isUploading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  papers,
  onUpload,
  onSelectPaper,
  onLoadBenchmark,
  isUploading
}) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-950/40 via-[#111827] to-cyan-950/30 border border-white/10 p-8 shadow-2xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>MongoDB Atlas Vector Search + Reciprocal Rank Fusion</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Turn complex scientific papers into <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-400">structured, explainable knowledge</span>.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            Upload PDFs to automatically extract section hierarchies, formulate verifiable multi-level summaries, execute citation-grounded Q&A, and synthesize cross-paper research gap matrices.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onLoadBenchmark}
              disabled={isUploading}
              className="flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-lg shadow-violet-600/30 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>Load Benchmark: Attention Is All You Need (Vaswani et al.)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
          dragActive
            ? 'border-cyan-400 bg-cyan-500/5'
            : 'border-white/10 hover:border-violet-500/50 bg-[#111827]/60'
        }`}
      >
        <input
          type="file"
          id="pdf-upload"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              onUpload(e.target.files[0]);
            }
          }}
        />

        <label htmlFor="pdf-upload" className="cursor-pointer block space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 shadow-inner">
            <UploadCloud className="w-7 h-7" />
          </div>
          <div>
            <span className="font-semibold text-slate-200 text-sm">
              {isUploading ? 'Ingesting, Chunking & Embedding Document...' : 'Upload Scientific PDF or drag & drop'}
            </span>
            <p className="text-xs text-slate-400 mt-1">
              Supports IEEE, ACM, arXiv papers up to 50MB. PyMuPDF section parsing & MongoDB vector indexing included.
            </p>
          </div>
          {isUploading && (
            <div className="max-w-xs mx-auto mt-4">
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 animate-pulse w-3/4"></div>
              </div>
              <span className="text-[10px] text-cyan-400 font-mono mt-1 block">Extracting layouts & computing RRF vectors...</span>
            </div>
          )}
        </label>
      </div>

      {/* Research Paper Library */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-violet-400" />
            <span>Indexed Research Library</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-mono">
              {papers.length}
            </span>
          </h2>
        </div>

        {papers.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-white/10 bg-[#111827]/40 text-slate-400 text-sm">
            No papers in your research library yet. Upload a PDF or click "Load Benchmark" above to test the platform.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {papers.map((paper) => (
              <div
                key={paper._id}
                className="group p-5 rounded-2xl bg-[#111827] border border-white/10 hover:border-violet-500/50 hover:shadow-xl transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[10px] text-slate-400">
                      {paper.pageCount} Pages • {paper.sections?.length || 4} Sections
                    </span>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      paper.status === 'COMPLETED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {paper.status === 'COMPLETED' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {paper.status}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-100 text-sm line-clamp-2 group-hover:text-violet-300 transition-colors">
                    {paper.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {paper.abstract || "Abstract processed and indexed into MongoDB vector store."}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between">
                  <button
                    onClick={() => onSelectPaper(paper)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition"
                  >
                    <span>Open in 3-Panel Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
