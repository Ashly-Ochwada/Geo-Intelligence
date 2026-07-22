import React, { useState, useRef } from 'react';
import { 
  Globe2, 
  Map, 
  SplitSquareVertical, 
  BarChart3, 
  Sparkles, 
  Search, 
  Upload, 
  Layers, 
  FileText, 
  Satellite, 
  TreePine, 
  Building2, 
  Zap, 
  Flame, 
  Pickaxe, 
  Sprout,
  Activity,
  Check,
  MapPin
} from 'lucide-react';
import { MapMode, IndustryVertical, SpatialLayer } from '../types';
import { extractGeoJsonCentroid } from './layers/LayerManager';

interface HeaderProps {
  currentMode: MapMode;
  onSelectMode: (mode: MapMode) => void;
  activeIndustry: IndustryVertical;
  onSelectIndustry: (industry: IndustryVertical) => void;
  onSearchLocation: (locationName: string, lat: number, lng: number) => void;
  onOpenLayers: () => void;
  onOpenAIModal: () => void;
  onOpenReportModal: () => void;
  visibleLayersCount: number;
  onAddCustomLayer?: (layer: SpatialLayer, targetCoords?: [number, number]) => void;
}

const LOCATION_PRESETS = [
  { name: 'Amazon Rainforest Basin', lat: -3.10, lng: -60.02, subtitle: 'Brazil • Forestry & Deforestation' },
  { name: 'San Francisco & Silicon Valley', lat: 37.77, lng: -122.42, subtitle: 'USA • Urban & Infrastructure' },
  { name: 'Iowa Corn Belt Hub', lat: 41.60, lng: -93.60, subtitle: 'USA • Agriculture & Crop NDVI' },
  { name: 'Sierra Nevada Alpine Ridge', lat: 37.20, lng: -119.25, subtitle: 'USA • Wildfire & Burn Severity' },
  { name: 'Great Barrier Reef Coast', lat: -16.80, lng: 145.80, subtitle: 'Australia • Marine & Water Quality' },
  { name: 'Benban Solar Park Sector', lat: 24.45, lng: 32.74, subtitle: 'Egypt • Renewable Energy' }
];

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  onSelectMode,
  activeIndustry,
  onSelectIndustry,
  onSearchLocation,
  onOpenLayers,
  onOpenAIModal,
  onOpenReportModal,
  visibleLayersCount,
  onAddCustomLayer
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredLocations = LOCATION_PRESETS.filter(loc => 
    loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectLocation = (loc: typeof LOCATION_PRESETS[0]) => {
    onSearchLocation(loc.name, loc.lat, loc.lng);
    setSearchQuery(loc.name);
    setShowDropdown(false);
  };

  // Direct File Upload Handler from Header
  const handleHeaderFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fileName = file.name.replace(/\.[^/.]+$/, "");

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const text = event.target?.result as string;
          const parsed = JSON.parse(text);
          const centroid = extractGeoJsonCentroid(parsed) || [37.77, -122.42];

          const createdLayer: SpatialLayer = {
            id: `header-upload-${Date.now()}`,
            name: fileName || 'Uploaded GeoJSON',
            description: `File layer uploaded via header centered at [${centroid[0].toFixed(2)}°, ${centroid[1].toFixed(2)}°]`,
            type: 'vector',
            visible: true,
            opacity: 0.85,
            color: '#38bdf8',
            category: 'Environment',
            dateCaptured: new Date().toISOString().split('T')[0],
            geoJsonData: parsed
          };

          if (onAddCustomLayer) {
            onAddCustomLayer(createdLayer, centroid);
          } else {
            onSearchLocation(fileName, centroid[0], centroid[1]);
          }

          setUploadNotice(`Loaded ${file.name}! Zoomed to location.`);
          setTimeout(() => setUploadNotice(null), 3500);
        } catch (err) {
          alert('Could not parse JSON file. Please ensure it is a valid GeoJSON object.');
        }
      };
      reader.readAsText(file);
    }
  };

  const industries: { id: IndustryVertical; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'All Industries', icon: <Globe2 className="w-3.5 h-3.5" /> },
    { id: 'agriculture', label: 'Agriculture', icon: <Sprout className="w-3.5 h-3.5" /> },
    { id: 'forestry', label: 'Forestry', icon: <TreePine className="w-3.5 h-3.5" /> },
    { id: 'urban', label: 'Urban & Infra', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'energy', label: 'Energy & Utilities', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'disaster', label: 'Wildfire & Risk', icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'mining', label: 'Mining', icon: <Pickaxe className="w-3.5 h-3.5" /> }
  ];

  return (
    <header className="bg-slate-900/90 border-b border-slate-800 text-slate-100 sticky top-0 z-50 backdrop-blur-md select-none">
      
      {/* Top Banner Row - Geometric Balance Style */}
      <div className="px-5 py-2.5 flex items-center justify-between gap-4 border-b border-slate-800/80">
        
        {/* Geometric Brand Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-sky-500 rounded-sm flex items-center justify-center text-slate-950 font-black shadow-sm shadow-sky-500/30">
            <svg className="w-5 h-5 text-slate-950" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-widest uppercase text-white leading-tight">
              GEO-INTELLIGENCE
            </h1>
            <p className="text-[10px] text-sky-400 mono leading-none mt-0.5">
              SYSTEM v4.2.0 // ACTIVE_STREAM
            </p>
          </div>
        </div>

        {/* Global Coordinate & Preset Search Bar */}
        <div className="relative flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search region, city, or coordinates..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className="w-full bg-slate-950 text-xs text-slate-100 pl-8 pr-8 py-1.5 rounded-sm border border-slate-800 focus:outline-none focus:border-sky-500 mono transition-colors"
            />
            {searchQuery && (
              <button 
                onClick={() => { setSearchQuery(''); setShowDropdown(false); }}
                className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-300 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-slate-900 border border-slate-800 rounded-sm shadow-2xl overflow-hidden z-50">
              <div className="px-3 py-1.5 text-[9px] uppercase tracking-widest font-bold text-slate-500 bg-slate-950/80 border-b border-slate-800">
                Key Geographic Monitoring Hubs
              </div>
              <div className="max-h-60 overflow-y-auto">
                {filteredLocations.length > 0 ? (
                  filteredLocations.map((loc, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectLocation(loc)}
                      className="w-full text-left px-3 py-2 hover:bg-slate-800 transition-colors border-b border-slate-800/50 flex items-center justify-between group"
                    >
                      <div>
                        <div className="text-xs font-semibold text-slate-200 group-hover:text-sky-400 transition-colors">
                          {loc.name}
                        </div>
                        <div className="text-[10px] text-slate-400">{loc.subtitle}</div>
                      </div>
                      <span className="text-[10px] text-sky-400 mono">
                        {loc.lat.toFixed(2)}°, {loc.lng.toFixed(2)}°
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-3 text-xs text-slate-400 text-center mono">
                    No location preset found.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons & Direct Upload Button */}
        <div className="flex items-center gap-2">
          
          {/* Direct File Upload Button */}
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.geojson,.kml,.gpx,.csv,.txt"
              onChange={handleHeaderFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/40 text-[10px] font-bold uppercase tracking-widest transition-all"
              title="Upload GeoJSON or spatial dataset to view and zoom on map"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Upload File</span>
            </button>
          </div>

          {/* Layer Drawer Toggle */}
          <button
            onClick={onOpenLayers}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-slate-800/80 hover:bg-slate-700 text-[10px] font-bold uppercase tracking-widest text-slate-200 border border-slate-700/80 transition-all"
          >
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>Layers</span>
            <span className="ml-0.5 px-1.5 py-0.2 bg-sky-950 text-sky-400 text-[10px] rounded-sm border border-sky-800 font-mono">
              {visibleLayersCount}
            </span>
          </button>

          {/* AI Insights Button */}
          <button
            onClick={onOpenAIModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-sky-500 text-slate-950 text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-sky-500/20 hover:bg-sky-400 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Vision</span>
          </button>

          {/* Report Exporter */}
          <button
            onClick={onOpenReportModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-slate-800/80 hover:bg-slate-700 text-[10px] font-bold uppercase tracking-widest text-slate-300 border border-slate-700 transition-all hidden lg:flex"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Report</span>
          </button>
        </div>
      </div>

      {/* Mode & Industry Selector Bar - Geometric Balance */}
      <div className="px-5 py-1.5 flex flex-wrap items-center justify-between gap-3 bg-slate-950">
        
        {/* Navigation View Modes */}
        <div className="flex items-center gap-4 text-[11px] uppercase tracking-tighter">
          <button
            onClick={() => onSelectMode('2d')}
            className={`pb-1 border-b-2 transition-all font-bold ${
              currentMode === '2d' 
                ? 'text-sky-400 border-sky-500' 
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            Dashboard
          </button>

          <button
            onClick={() => onSelectMode('split-compare')}
            className={`pb-1 border-b-2 transition-all font-bold ${
              currentMode === 'split-compare' 
                ? 'text-sky-400 border-sky-500' 
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            Analysis Compare
          </button>

          <button
            onClick={() => onSelectMode('analytics')}
            className={`pb-1 border-b-2 transition-all font-bold ${
              currentMode === 'analytics' 
                ? 'text-sky-400 border-sky-500' 
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            Metrics
          </button>
        </div>

        {/* Industry Focus Domain Pills */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          {industries.map(ind => (
            <button
              key={ind.id}
              onClick={() => onSelectIndustry(ind.id)}
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                activeIndustry === ind.id
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/50'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {ind.icon}
              <span>{ind.label}</span>
            </button>
          ))}
        </div>

        {/* File Upload Toast Notification Notice */}
        {uploadNotice && (
          <div className="text-[10px] text-emerald-400 font-mono bg-emerald-950/80 border border-emerald-700 px-2 py-0.5 rounded-sm flex items-center gap-1">
            <Check className="w-3 h-3" />
            <span>{uploadNotice}</span>
          </div>
        )}
      </div>
    </header>
  );
};
