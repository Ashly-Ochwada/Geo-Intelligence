import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  XCircle, 
  Compass, 
  MapPin, 
  BarChart, 
  RefreshCw, 
  Zap, 
  ShieldAlert,
  ArrowUpRight
} from 'lucide-react';
import { AIAnalysisResult } from '../../types';

interface AIAnalysisModalProps {
  locationName: string;
  coordinates: [number, number];
  aiResult: AIAnalysisResult;
  onRunAnalysis: (customPrompt?: string) => void;
  isLoading: boolean;
  onClose: () => void;
}

export const AIAnalysisModal: React.FC<AIAnalysisModalProps> = ({
  locationName,
  coordinates,
  aiResult,
  onRunAnalysis,
  isLoading,
  onClose
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [analysisType, setAnalysisType] = useState('land_cover');

  const handleTriggerRun = () => {
    onRunAnalysis(customPrompt);
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-950 text-red-400 border border-red-800 flex items-center gap-1"><XCircle className="w-3 h-3"/> Critical</span>;
      case 'warning':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-400 border border-amber-800 flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> Warning</span>;
      case 'positive':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Optimal</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-800 flex items-center gap-1"><Info className="w-3 h-3"/> Info</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/90 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl text-slate-100 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-600 to-emerald-500 p-0.5 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[6px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <div>
              <h2 className="font-bold text-base text-white">AI Geospatial Intelligence Engine</h2>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <MapPin className="w-3 h-3 text-cyan-400" />
                <span>{locationName} ({coordinates[0].toFixed(3)}°, {coordinates[1].toFixed(3)}°)</span>
              </div>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xs px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700"
          >
            ✕ Close
          </button>
        </div>

        {/* Modal Body Scroll Area */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          
          {/* Custom Prompt Input Bar */}
          <div className="bg-slate-950/90 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Run Custom AI Satellite Query</span>
              <span className="text-[10px] text-cyan-400 font-mono">Gemini 3.6 Flash Server Model</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Analyze deforestation risk, illegal mining tracks, or urban heat island expansion..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleTriggerRun}
                disabled={isLoading}
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white text-xs font-semibold rounded-lg shadow-lg flex items-center gap-1.5 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5" />
                    <span>Analyze</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Report Overview Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2 bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-1">
              <h3 className="font-bold text-sm text-cyan-300">{aiResult.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{aiResult.summary}</p>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex flex-col items-center justify-center text-center">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                Ecological Health Score
              </div>
              <div className="text-3xl font-extrabold font-mono text-emerald-400">
                {aiResult.overallScore}<span className="text-xs text-slate-500">/100</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1">High Canopy Vitality</div>
            </div>
          </div>

          {/* Land Cover Classification Distribution */}
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Land Cover Classification Breakdown
              </h4>
              <span className="text-[10px] font-mono text-slate-400">10m Sentinel-2 Resolution</span>
            </div>

            {/* Stacked Percentage Bar */}
            <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-800">
              {aiResult.landCoverDistribution.map((item, idx) => (
                <div
                  key={idx}
                  style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                  className="h-full transition-all"
                  title={`${item.category}: ${item.percentage}%`}
                />
              ))}
            </div>

            {/* Legend Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {aiResult.landCoverDistribution.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-900 p-2 rounded-lg border border-slate-800 text-xs">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-300 text-[11px] truncate">{item.category}</span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-slate-100 ml-1">
                    {item.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Insights List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Detected Spatial Anomaly & Feature Insights
            </h4>

            <div className="space-y-2">
              {aiResult.keyInsights.map((insight, idx) => (
                <div key={idx} className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-100">{insight.topic}</span>
                    {getSeverityBadge(insight.severity)}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{insight.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable GIS Recommendations */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Recommended GIS Interventions & Next Steps</span>
            </h4>
            <ul className="space-y-1.5 pl-1">
              {aiResult.recommendations.map((rec, idx) => (
                <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
