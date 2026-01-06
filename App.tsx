
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AlgorithmType, PredictionResult, AppTheme, DataPoint, StoredPrediction } from './types';
import { predict, generateTrainingData } from './services/mlEngine';
import { generateReportNarrative } from './services/geminiService';
import { savePrediction, getAllPredictions, clearHistory } from './services/dbService';
import MLVisualization from './components/MLVisualization';
import ChatBox from './components/ChatBox';

const App: React.FC = () => {
  const [age, setAge] = useState<number>(35);
  const [income, setIncome] = useState<number>(72000);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>(AlgorithmType.KNN);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [dataset, setDataset] = useState<DataPoint[]>(generateTrainingData());
  const [history, setHistory] = useState<StoredPrediction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<string>("");
  const [theme, setTheme] = useState<AppTheme>({
    primary: '#6366f1',
    secondary: '#10b981',
    background: '#f1f5f9'
  });

  // Load history on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const pastData = await getAllPredictions();
        setHistory(pastData);
      } catch (err) {
        console.error("Database synchronization failed", err);
      }
    };
    loadHistory();
  }, []);

  const handlePredict = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const result = predict(age, income, algorithm, dataset);
    setPrediction(result);
    
    // Save to Database
    try {
      await savePrediction(result);
      const updatedHistory = await getAllPredictions();
      setHistory(updatedHistory);
    } catch (err) {
      console.error("DB Save Error:", err);
    }

    const narrative = await generateReportNarrative(result);
    setReport(narrative);
    setLoading(false);
  };

  const handlePointClick = (newAge: number, newIncome: number) => {
    setAge(newAge);
    setIncome(newIncome);
  };

  const handleHistoryClick = (item: StoredPrediction) => {
    setAge(item.input.age);
    setIncome(item.input.income);
    setAlgorithm(item.algorithm);
    setPrediction(item);
    setReport("Relayed from historical records. Click 'Generate Prediction' for fresh analysis.");
  };

  const handleClearHistory = async () => {
    if (confirm("Are you sure you want to clear all stored records?")) {
      await clearHistory();
      setHistory([]);
    }
  };

  const downloadReport = () => {
    if (!prediction) return;
    const content = `PURCHASE PREDICT PRO REPORT\nGenerated: ${new Date().toLocaleString()}\nAlgorithm: ${prediction.algorithm}\n\nMetrics:\n- Age: ${prediction.input.age}\n- Income: $${prediction.input.income.toLocaleString()}\n\nResult:\n- Prediction: ${prediction.prediction}\n- Confidence: ${Math.round(prediction.confidence * 100)}%\n\nAnalysis:\n${report}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PurchasePredict_Insight_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', theme.primary);
    document.documentElement.style.setProperty('--secondary-color', theme.secondary);
    document.documentElement.style.setProperty('--bg-color', theme.background);
  }, [theme]);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen relative">
      {/* SIDEBAR - CONTROL CENTER */}
      <aside className="w-full lg:w-80 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 p-6 flex flex-col gap-8 shadow-sm z-30 lg:fixed lg:h-full overflow-y-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 rotate-3 transition-colors">
            <i className="fas fa-layer-group text-lg"></i>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-slate-800 leading-none">PREDICT PRO</h1>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">Intelligence Unit</span>
          </div>
        </div>

        <nav className="space-y-8">
          {/* SECTION: ENGINE */}
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase tracking-widest font-black text-slate-400">Algorithm Engine</h3>
            <div className="flex flex-col gap-2">
              {[AlgorithmType.KNN, AlgorithmType.LOGISTIC_REGRESSION].map(type => (
                <button
                  key={type}
                  onClick={() => setAlgorithm(type)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all text-sm font-bold ${
                    algorithm === type 
                    ? 'border-primary bg-primary/5 text-primary' 
                    : 'border-slate-100 text-slate-500 hover:border-slate-200'
                  }`}
                >
                  {type}
                  {algorithm === type && <i className="fas fa-check-circle text-xs"></i>}
                </button>
              ))}
            </div>
          </div>

          {/* SECTION: PARAMETERS */}
          <div className="space-y-6">
            <h3 className="text-[10px] uppercase tracking-widest font-black text-slate-400">Target Parameters</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold text-slate-600 uppercase">Age</span>
                <span className="text-sm font-black text-primary font-mono-data">{age}<span className="text-[10px] ml-1 font-bold text-slate-400">YRS</span></span>
              </div>
              <input type="range" min="18" max="80" value={age} onChange={e => setAge(parseInt(e.target.value))} className="w-full" />
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-xs font-bold text-slate-600 uppercase">Annual Income</span>
                <span className="text-sm font-black text-primary font-mono-data">${(income/1000).toFixed(0)}<span className="text-[10px] ml-1 font-bold text-slate-400">K</span></span>
              </div>
              <input type="range" min="20000" max="150000" step="1000" value={income} onChange={e => setIncome(parseInt(e.target.value))} className="w-full" />
            </div>
          </div>
        </nav>

        <div className="mt-auto space-y-6">
          <button 
            onClick={handlePredict}
            disabled={loading}
            className="w-full py-4 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-wider shadow-xl shadow-indigo-100 hover:translate-y-[-2px] active:translate-y-[0px] transition-all disabled:opacity-50"
          >
            {loading ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-bolt mr-2"></i>}
            Generate Prediction
          </button>

          {/* THEME SELECTOR */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">Theme</span>
            <div className="flex gap-2">
              {['primary', 'secondary', 'background'].map(key => (
                <div key={key} className="relative group">
                  <input 
                    type="color" 
                    value={theme[key as keyof AppTheme]} 
                    onChange={e => setTheme(prev => ({...prev, [key]: e.target.value}))}
                    className="w-5 h-5 rounded-full border border-slate-200 cursor-pointer overflow-hidden opacity-0 absolute inset-0 z-10"
                  />
                  <div className="w-5 h-5 rounded-full border border-slate-200 shadow-sm transition-colors" style={{ backgroundColor: theme[key as keyof AppTheme] }}></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="flex-1 lg:ml-80 p-6 lg:p-10 min-h-screen">
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
          
          {/* HEADER AREA */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">Executive Dashboard</h2>
              <p className="text-slate-500 font-medium">Model Status: <span className="text-emerald-500 font-bold">● OPERATIONAL</span></p>
            </div>
          </div>

          {/* TOP GRID */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* VIZ CARD */}
            <div className="xl:col-span-2">
              <MLVisualization 
                prediction={prediction} 
                dataset={dataset}
                primaryColor={theme.primary} 
                secondaryColor={theme.secondary}
                onPointClick={handlePointClick}
              />
            </div>

            {/* PREDICTION HERO CARD */}
            <div className={`glass-card rounded-3xl p-8 flex flex-col items-center justify-center transition-all duration-700 relative overflow-hidden ${
              prediction 
                ? (prediction.prediction === 'Yes' ? 'prediction-glow-yes bg-white/90' : 'prediction-glow-no bg-white/90') 
                : 'bg-white/50'
            }`}>
              {!prediction ? (
                <div className="text-center space-y-4 animate-pulse">
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
                    <i className="fas fa-brain text-slate-300 text-2xl"></i>
                  </div>
                  <div className="space-y-2">
                    <p className="font-black text-slate-300 uppercase tracking-widest text-xs">Waiting For Input</p>
                    <p className="text-xs text-slate-400 font-medium px-8">Ready for new inference task. Adjust parameters above.</p>
                  </div>
                </div>
              ) : (
                <div className="w-full text-center space-y-8 animate-in zoom-in fade-in duration-500">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Classification</span>
                    <h4 className="text-sm font-bold text-slate-500 uppercase">{prediction.algorithm} Result</h4>
                  </div>
                  
                  <div className="space-y-0">
                    <div className={`text-7xl font-black tracking-tighter transition-colors ${prediction.prediction === 'Yes' ? 'text-secondary' : 'text-rose-500'}`}>
                      {prediction.prediction === 'Yes' ? 'YES' : 'NO'}
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Decision Probability</p>
                  </div>

                  <div className="w-full space-y-2">
                    <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase">
                      <span>Confidence</span>
                      <span>{Math.round(prediction.confidence * 100)}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-1000 ease-out"
                        style={{ width: `${prediction.confidence * 100}%`, backgroundColor: theme.primary }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* HISTORY SECTION (CONNECTED DATABASE) */}
          <div className="animate-in slide-in-from-bottom-8 duration-500 delay-200">
            <div className="glass-card rounded-3xl p-8">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                    <i className="fas fa-history"></i>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800 leading-none">Prediction History</h3>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Managed by IndexedDB</span>
                  </div>
                </div>
                {history.length > 0 && (
                  <button 
                    onClick={handleClearHistory}
                    className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-rose-600 transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-slate-100 rounded-3xl">
                  <i className="fas fa-database text-slate-200 text-3xl mb-4"></i>
                  <p className="text-slate-400 text-sm font-medium">No records found in local storage.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] font-black text-slate-400 uppercase border-b border-slate-100">
                        <th className="pb-4 px-2">Timestamp</th>
                        <th className="pb-4 px-2">Algorithm</th>
                        <th className="pb-4 px-2">Inputs</th>
                        <th className="pb-4 px-2">Prediction</th>
                        <th className="pb-4 px-2">Confidence</th>
                        <th className="pb-4 px-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {history.map((item) => (
                        <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-2 text-xs font-semibold text-slate-500">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="py-4 px-2 text-xs font-bold text-slate-700">{item.algorithm}</td>
                          <td className="py-4 px-2 text-xs font-mono-data text-slate-500">
                            {item.input.age} / ${item.input.income.toLocaleString()}
                          </td>
                          <td className="py-4 px-2">
                            <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${
                              item.prediction === 'Yes' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                            }`}>
                              {item.prediction}
                            </span>
                          </td>
                          <td className="py-4 px-2 text-xs font-bold text-slate-600">
                            {Math.round(item.confidence * 100)}%
                          </td>
                          <td className="py-4 px-2 text-right">
                            <button 
                              onClick={() => handleHistoryClick(item)}
                              className="text-[10px] font-black text-primary uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              Restore
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* INDIVIDUAL INSIGHTS / REPORT SECTION */}
          {prediction && (
            <div className="animate-in slide-in-from-bottom-12 duration-700 delay-150">
              <div className="glass-card rounded-3xl overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-primary border border-indigo-100">
                      <i className="fas fa-sparkles text-xl"></i>
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-800">Intelligence Briefing</h3>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-tighter">AI Generated Narrative</p>
                    </div>
                  </div>
                  <button 
                    onClick={downloadReport}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg"
                  >
                    <i className="fas fa-file-export"></i>
                    Export Report
                  </button>
                </div>
                
                <div className="p-8 lg:p-12">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
                          <i className="fas fa-search"></i> Methodology Explanation
                        </div>
                        <p className="text-slate-600 leading-relaxed text-sm font-medium border-l-4 border-primary/20 pl-6 py-2 italic">
                          "{prediction.explanation}"
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                           <span className="block text-[10px] font-black text-slate-400 uppercase mb-1">Target Age</span>
                           <span className="text-lg font-black text-slate-800 font-mono-data">{prediction.input.age}</span>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                           <span className="block text-[10px] font-black text-slate-400 uppercase mb-1">Compute Reliability</span>
                           <span className="text-lg font-black text-emerald-500 font-mono-data">99.8%</span>
                        </div>
                      </div>
                   </div>

                   <div className="prose prose-slate max-w-none">
                     <div className="bg-slate-50/50 p-8 rounded-3xl border border-slate-100 relative shadow-inner">
                        <div className="absolute top-4 right-6 text-slate-200">
                          <i className="fas fa-quote-right text-4xl"></i>
                        </div>
                        <div className="whitespace-pre-wrap text-slate-700 leading-loose font-serif text-lg first-letter:text-4xl first-letter:font-black first-letter:mr-1 first-letter:text-primary">
                          {report || "Synchronizing with cloud engine..."}
                        </div>
                     </div>
                   </div>
                </div>
              </div>
            </div>
          )}

          <footer className="text-center pb-10 pt-4">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">
              PredictPro Intelligence Unit &copy; 2024
            </p>
          </footer>
        </div>
      </main>

      {/* AI CHATBOX COMPONENT */}
      <ChatBox prediction={prediction} dataset={dataset} primaryColor={theme.primary} />
    </div>
  );
};

export default App;
