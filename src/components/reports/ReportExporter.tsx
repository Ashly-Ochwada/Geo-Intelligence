import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Share2, 
  Check, 
  Printer, 
  Sparkles, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  Table, 
  Image, 
  FileCode 
} from 'lucide-react';
import { AIAnalysisResult } from '../../types';

interface ReportExporterProps {
  locationName: string;
  coordinates: [number, number];
  aiResult: AIAnalysisResult;
  onClose: () => void;
}

export const ReportExporter: React.FC<ReportExporterProps> = ({
  locationName,
  coordinates,
  aiResult,
  onClose
}) => {
  const [reportTitle, setReportTitle] = useState('Geospatial Intelligence & Environmental Risk Report');
  const [organization, setOrganization] = useState('Global Earth Observation & GIS Taskforce');
  const [analystNotes, setAnalystNotes] = useState('Field verification recommended for satellite detected clearing zones along the northwest river corridor.');
  const [copied, setCopied] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const handleExportPDF = () => {
    window.print();
  };

  const handleDownloadGeoJSON = () => {
    const geoJsonData = {
      type: 'FeatureCollection',
      metadata: {
        title: reportTitle,
        organization,
        location: locationName,
        coordinates,
        generatedAt: new Date().toISOString()
      },
      features: [
        {
          type: 'Feature',
          properties: {
            name: locationName,
            ecologicalScore: aiResult.overallScore,
            analystNotes
          },
          geometry: {
            type: 'Point',
            coordinates: [coordinates[1], coordinates[0]]
          }
        }
      ]
    };

    const blob = new Blob([JSON.stringify(geoJsonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Geospatial_Report_${locationName.replace(/[^a-zA-Z0-9]/g, '_')}.geojson`;
    a.click();
    URL.revokeObjectURL(url);

    setExportSuccess('GeoJSON Spatial Report downloaded successfully!');
    setTimeout(() => setExportSuccess(null), 3000);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl text-slate-100 overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            <h2 className="font-bold text-base text-white">Export Executive GIS Report</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xs px-2.5 py-1 bg-slate-800 rounded-lg"
          >
            ✕ Close
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Report Title</label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 font-medium focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Organization / Department</label>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Analyst Field Notes & Annotations</label>
            <textarea
              rows={3}
              value={analystNotes}
              onChange={(e) => setAnalystNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Report Summary Card Preview */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-bold text-cyan-400">{reportTitle}</span>
              <span className="text-[10px] font-mono text-slate-400">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="text-[11px] text-slate-300">
              <span className="font-semibold text-slate-400">Location:</span> {locationName} ({coordinates[0].toFixed(3)}°, {coordinates[1].toFixed(3)}°)
            </div>
            <div className="text-[11px] text-slate-300">
              <span className="font-semibold text-slate-400">Score:</span> {aiResult.overallScore}/100 Ecological Health Index
            </div>
          </div>

          {exportSuccess && (
            <div className="bg-emerald-950 border border-emerald-700 text-emerald-300 p-3 rounded-xl flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{exportSuccess}</span>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={handleCopyShareLink}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'Link Copied!' : 'Copy Share URL'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadGeoJSON}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold flex items-center gap-1.5"
            >
              <FileCode className="w-4 h-4 text-cyan-400" />
              <span>Export GeoJSON</span>
            </button>

            <button
              onClick={handleExportPDF}
              className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-bold rounded-lg shadow-lg flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
