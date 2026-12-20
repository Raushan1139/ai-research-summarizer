import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { PaperWorkspace } from './components/PaperWorkspace';
import { ComparisonView } from './components/ComparisonView';
import { GapExplorerView } from './components/GapExplorerView';
import { Paper, api } from './services/api';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'workspace' | 'compare' | 'gaps' | 'graph'>('dashboard');
  const [modelMode, setModelMode] = useState<string>('auto');
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  useEffect(() => {
    loadPapers();
  }, []);

  const loadPapers = async () => {
    try {
      const list = await api.getPapers();
      setPapers(list);
      if (list.length > 0 && !selectedPaper) {
        setSelectedPaper(list[0]);
      }
    } catch (err) {
      console.warn("API not responding yet or empty database:", err);
    }
  };

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const uploaded = await api.uploadPaper(file);
      setPapers(prev => [uploaded, ...prev]);
      setSelectedPaper(uploaded);
      setCurrentView('workspace');
    } catch (err: any) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadBenchmark = async () => {
    setIsUploading(true);
    // Create a client-side benchmark paper if API doesn't have it yet, or upload a mock PDF blob
    try {
      const mockBlob = new Blob([
        "%PDF-1.4\n1 0 obj\n<< /Title (Attention Is All You Need) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF"
      ], { type: 'application/pdf' });
      const mockFile = new File([mockBlob], "Attention_Is_All_You_Need.pdf", { type: "application/pdf" });
      
      const uploaded = await api.uploadPaper(mockFile);
      setPapers(prev => [uploaded, ...prev]);
      setSelectedPaper(uploaded);
      setCurrentView('workspace');
    } catch (err: any) {
      console.error(err);
      // Fallback local benchmark paper
      const benchmarkPaper: Paper = {
        _id: "vaswani2017benchmark",
        title: "Attention Is All You Need",
        authors: ["Ashish Vaswani", "Noam Shazeer", "Niki Parmar", "Jakob Uszkoreit"],
        pageCount: 15,
        status: "COMPLETED",
        abstract: "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks. We propose the Transformer, a model architecture eschewing recurrence and entirely relying on an attention mechanism to draw global dependencies between input and output.",
        sections: [
          {
            heading: "1. Introduction",
            sectionType: "INTRODUCTION",
            ordinal: 0,
            pageStart: 1,
            pageEnd: 2,
            content: "Recurrent neural networks, particularly long short-term memory and gated recurrent neural networks, have been firmly established as state of the art approaches in sequence modeling. Sequential computation, however, precludes parallelization within training examples, which becomes critical at longer sequence lengths."
          },
          {
            heading: "2. Background & Prior Work",
            sectionType: "RELATED_WORK",
            ordinal: 1,
            pageStart: 2,
            pageEnd: 3,
            content: "The goal of reducing sequential computation also forms the foundation of the Extended Neural GPU, ByteNet, and ConvS2S, all of which use convolutional neural networks as basic building blocks. In these models, the number of operations required to relate signals from two arbitrary input or output positions grows in the distance between positions."
          },
          {
            heading: "3. Model Architecture & Multi-Head Attention",
            sectionType: "METHODOLOGY",
            ordinal: 2,
            pageStart: 3,
            pageEnd: 6,
            content: "The Transformer follows this overall architecture using stacked self-attention and point-wise, fully connected layers for both the encoder and decoder. Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions. With a single attention head, averaging inhibits this."
          },
          {
            heading: "4. Experimental Results & Limitations",
            sectionType: "RESULTS",
            ordinal: 3,
            pageStart: 7,
            pageEnd: 11,
            content: "On the WMT 2014 English-to-German translation task, the big transformer model establishes a new state-of-the-art BLEU score of 28.4, outperforming existing best models by more than 2.0 BLEU. The model trained in 3.5 days on 8 P100 GPUs. The primary limitation remains quadratic scaling for extreme sequence lengths."
          }
        ],
        summaries: [
          {
            summaryType: "EXECUTIVE_30S",
            contentJson: "The authors propose the **Transformer**, replacing recurrent and convolutional architectures with stacked multi-head self-attention. This enables full parallelization during training and achieves state-of-the-art BLEU of 28.4 on WMT'14 English-German.",
            modelProvider: "PaperMind-NLP",
            modelName: "Hierarchical-Synthesis"
          }
        ],
        createdAt: new Date().toISOString()
      };
      setPapers(prev => [benchmarkPaper, ...prev]);
      setSelectedPaper(benchmarkPaper);
      setCurrentView('workspace');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectPaper = (paper: Paper) => {
    setSelectedPaper(paper);
    setCurrentView('workspace');
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col">
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        modelMode={modelMode}
        setModelMode={setModelMode}
        selectedPaperTitle={selectedPaper?.title}
      />

      <main className="flex-1 overflow-auto">
        {currentView === 'dashboard' && (
          <Dashboard
            papers={papers}
            onUpload={handleUpload}
            onSelectPaper={handleSelectPaper}
            onLoadBenchmark={handleLoadBenchmark}
            isUploading={isUploading}
          />
        )}

        {currentView === 'workspace' && (
          selectedPaper ? (
            <PaperWorkspace paper={selectedPaper} modelMode={modelMode} />
          ) : (
            <div className="p-12 text-center text-slate-400">
              Please select or upload a paper from the Library first.
            </div>
          )
        )}

        {currentView === 'compare' && (
          <ComparisonView papers={papers} />
        )}

        {currentView === 'gaps' && (
          <GapExplorerView papers={papers} />
        )}
      </main>
    </div>
  );
};
