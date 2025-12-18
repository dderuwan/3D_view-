
import React, { useState, useCallback, useRef } from 'react';
import Viewer3D from './components/Viewer3D';
import { analyzeModelImage } from './services/geminiService';
import { ModelConfig, AnalysisResult } from './types';
import { 
  Box, 
  Upload, 
  Zap, 
  Info, 
  Maximize, 
  RotateCw, 
  Layers, 
  ChevronRight,
  Loader2,
  Sparkles
} from 'lucide-react';

const App: React.FC = () => {
  const [model, setModel] = useState<ModelConfig | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setModel({
        url,
        name: file.name
      });
      setAnalysis(null); // Clear previous analysis
    }
  };

  const triggerAnalysis = () => {
    if (!model) return;
    setIsAnalyzing(true);
    // Trigger the capture from Viewer3D using the global ref we attached
    if ((window as any).captureCanvas) {
      (window as any).captureCanvas();
    }
  };

  const handleCapture = useCallback(async (dataUrl: string) => {
    try {
      const description = await analyzeModelImage(dataUrl);
      setAnalysis({
        description,
        timestamp: Date.now()
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 font-sans text-slate-100">
      {/* Sidebar */}
      <aside 
        className={`${
          sidebarOpen ? 'w-80' : 'w-0'
        } transition-all duration-300 ease-in-out border-r border-slate-800 bg-slate-900 flex flex-col overflow-hidden relative shadow-2xl z-20`}
      >
        <div className="p-6 flex flex-col h-full space-y-8 min-w-[320px]">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <Box size={20} className="text-white" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">Scene Explorer</h1>
            </div>
            <p className="text-slate-400 text-xs uppercase tracking-widest font-semibold">Gemini Powered 3D Viewer</p>
          </div>

          {/* Model Controls */}
          <section className="space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Layers size={16} className="text-indigo-400" /> Assets
            </h2>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group cursor-pointer border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-xl p-6 transition-all bg-slate-800/50 hover:bg-slate-800"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".glb,.gltf" 
                className="hidden" 
              />
              <div className="flex flex-col items-center space-y-2">
                <Upload className="text-slate-500 group-hover:text-indigo-400 transition-colors" />
                <span className="text-sm text-slate-400 text-center">
                  {model ? 'Change GLB Model' : 'Load scene.glb or .gltf'}
                </span>
              </div>
            </div>
            {model && (
              <div className="bg-slate-800 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center space-x-3 truncate">
                  <Box size={14} className="text-indigo-400 flex-shrink-0" />
                  <span className="text-xs font-medium truncate">{model.name}</span>
                </div>
                <button 
                  onClick={() => setModel(null)}
                  className="text-slate-500 hover:text-red-400 transition-colors"
                >
                  &times;
                </button>
              </div>
            )}
          </section>

          {/* Analysis Section */}
          <section className="flex-1 flex flex-col space-y-4 min-h-0">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Zap size={16} className="text-amber-400" /> AI Insights
              </h2>
              {model && !isAnalyzing && (
                <button 
                  onClick={triggerAnalysis}
                  className="text-[10px] px-2 py-1 bg-amber-500/20 text-amber-300 rounded hover:bg-amber-500/30 transition-colors"
                >
                  RE-SCAN
                </button>
              )}
            </div>
            
            <div className="flex-1 bg-slate-800/30 rounded-xl border border-slate-800 p-4 overflow-y-auto">
              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center h-full space-y-3 opacity-60">
                  <Loader2 className="animate-spin text-amber-400" size={32} />
                  <p className="text-xs text-center">Analyzing 3D Scene Geometry...</p>
                </div>
              ) : analysis ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Sparkles size={14} />
                    <span className="text-xs font-bold uppercase tracking-wider">Gemini Report</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed font-light italic">
                    "{analysis.description}"
                  </p>
                  <p className="text-[10px] text-slate-500 pt-4 border-t border-slate-700/50">
                    Scan completed at {new Date(analysis.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
                  <div className="p-4 bg-slate-800 rounded-full">
                    <Info size={24} />
                  </div>
                  <p className="text-xs text-center max-w-[160px]">
                    Load a model and click analyze to see Gemini's feedback.
                  </p>
                  {model && (
                    <button 
                      onClick={triggerAnalysis}
                      className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-bold transition-all shadow-lg hover:shadow-indigo-500/20"
                    >
                      Run AI Analysis
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Footer Info */}
          <div className="pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span>v1.0.0 Stable</span>
              <span>R3F v8 + Gemini 3</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 z-10">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <ChevronRight className={`transition-transform duration-300 ${sidebarOpen ? 'rotate-180' : ''}`} />
          </button>
          
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center text-xs text-slate-400 bg-slate-800 rounded-full px-3 py-1">
                <RotateCw size={12} className="mr-2" /> Orbit Active
              </div>
              <div className="flex items-center text-xs text-slate-400 bg-slate-800 rounded-full px-3 py-1">
                <Maximize size={12} className="mr-2" /> HQ Render
              </div>
            </div>
          </div>
        </header>

        {/* 3D Content */}
        <div className="flex-1">
          <Viewer3D modelUrl={model?.url || null} onCapture={handleCapture} />
        </div>

        {/* Floating Controls Overlay */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-full px-6 py-3 flex items-center space-x-6 shadow-2xl z-10">
           <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center space-y-1 hover:text-indigo-400 transition-colors group"
           >
             <Upload size={18} />
             <span className="text-[10px] uppercase font-bold tracking-tighter">Load</span>
           </button>
           <div className="h-8 w-[1px] bg-slate-700"></div>
           <button 
            disabled={!model || isAnalyzing}
            onClick={triggerAnalysis}
            className={`flex flex-col items-center space-y-1 transition-all group ${(!model || isAnalyzing) ? 'opacity-30 cursor-not-allowed' : 'hover:text-amber-400'}`}
           >
             <Zap size={18} className={isAnalyzing ? 'animate-pulse' : ''} />
             <span className="text-[10px] uppercase font-bold tracking-tighter">Analyze</span>
           </button>
        </div>
      </main>
    </div>
  );
};

export default App;
