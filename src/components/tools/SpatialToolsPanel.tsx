import React, { useState, useMemo } from 'react';
import { 
  Ruler, 
  Sliders, 
  TrendingUp, 
  Radio, 
  Check,
  RefreshCw,
  Zap
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface SpatialToolsPanelProps {
  currentCoordinates: [number, number];
  onGenerateBuffer: (radiusKm: number) => void;
  selectedBandCombination: string;
  onSelectBandCombination: (bands: string) => void;
}

export const SpatialToolsPanel: React.FC<SpatialToolsPanelProps> = ({
  currentCoordinates,
  onGenerateBuffer,
  selectedBandCombination,
  onSelectBandCombination
}) => {
  const [activeTab, setActiveTab] = useState<'measure' | 'buffer' | 'elevation' | 'bands'>('measure');
  const [bufferRadius, setBufferRadius] = useState<number>(5);
  const [bufferFeedback, setBufferFeedback] = useState<boolean>(false);

  // Measurement State
  const [calcDistanceKm, setCalcDistanceKm] = useState<number>(14.2);
  const [calcAreaSqKm, setCalcAreaSqKm] = useState<number>(38.5);

  const bandOptions = [
    { id: 'truecolor', label: 'True Color (RGB)', detail: 'B04, B03, B02 (Natural Human Vision)' },
    { id: 'falsecolor_ir', label: 'False Color Infrared', detail: 'B08 (NIR), B04 (Red), B03 (Green) — Highlights Vegetation' },
    { id: 'ndvi', label: 'NDVI Vegetation Health', detail: '(NIR - Red) / (NIR + Red) — Chlorophyll Biomass' },
    { id: 'ndwi', label: 'NDWI Water Index', detail: '(Green - NIR) / (Green + NIR) — Moisture & Rivers' },
    { id: 'swir_burn', label: 'SWIR Burn Severity', detail: 'B12 (SWIR2), B08 (NIR) — Wildfire & Thermal Burn' }
  ];

  // Dynamic Elevation Profile calculation based on coordinates
  const dynamicElevationData = useMemo(() => {
    const lat = currentCoordinates[0];
    const lng = currentCoordinates[1];
    const baseElev = Math.abs(Math.sin(lat * 0.15) * 350 + Math.cos(lng * 0.15) * 250 + 140);

    const points = [];
    for (let i = 0; i <= 15; i++) {
      const dist = parseFloat((i * 1.0).toFixed(1));
      const variation = Math.sin(i * 0.7 + lat * 2) * 90 + Math.cos(i * 1.3 + lng * 2) * 60;
      const elev = Math.max(15, Math.round(baseElev + variation));
      points.push({ distanceKm: dist, elevationM: elev });
    }
    return points;
  }, [currentCoordinates]);

  const elevStats = useMemo(() => {
    const elevs = dynamicElevationData.map(d => d.elevationM);
    const min = Math.min(...elevs);
    const max = Math.max(...elevs);
    const avg = Math.round(elevs.reduce((a, b) => a + b, 0) / elevs.length);
    const delta = max - min;
    return { min, max, avg, delta };
  }, [dynamicElevationData]);

  const handleBufferClick = () => {
    onGenerateBuffer(bufferRadius);
    setBufferFeedback(true);
    setTimeout(() => setBufferFeedback(false), 2500);
  };

  return (
    <div className="bg-slate-950/95 border border-slate-800 rounded-sm p-3.5 text-slate-100 shadow-2xl backdrop-blur-md max-w-xs w-full space-y-3.5 select-none">
      
      {/* Tool Navigation Bar - Geometric Balance Tabs */}
      <div className="flex items-center bg-slate-900 p-0.5 rounded-sm border border-slate-800">
        <button
          onClick={() => setActiveTab('measure')}
          className={`flex-1 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${
            activeTab === 'measure' ? 'bg-sky-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Ruler className="w-3 h-3" />
          <span>Measure</span>
        </button>

        <button
          onClick={() => setActiveTab('buffer')}
          className={`flex-1 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${
            activeTab === 'buffer' ? 'bg-sky-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3 h-3" />
          <span>Buffer</span>
        </button>

        <button
          onClick={() => setActiveTab('elevation')}
          className={`flex-1 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${
            activeTab === 'elevation' ? 'bg-sky-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-3 h-3" />
          <span>Elevation</span>
        </button>

        <button
          onClick={() => setActiveTab('bands')}
          className={`flex-1 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${
            activeTab === 'bands' ? 'bg-sky-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3 h-3" />
          <span>Bands</span>
        </button>
      </div>

      {/* Tab 1: Measure Tool */}
      {activeTab === 'measure' && (
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-slate-300 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800 pb-1.5">
            <span>Spatial Measurement</span>
            <span className="text-[10px] text-sky-400 mono">Geodesic</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-900 p-2.5 rounded-sm border border-slate-800 space-y-0.5">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Distance Vector</div>
              <div className="text-sm font-bold mono text-sky-400">{calcDistanceKm} km</div>
              <div className="text-[9px] text-slate-500 mono">{(calcDistanceKm * 0.621371).toFixed(2)} mi</div>
            </div>

            <div className="bg-slate-900 p-2.5 rounded-sm border border-slate-800 space-y-0.5">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Polygon Area</div>
              <div className="text-sm font-bold mono text-emerald-400">{calcAreaSqKm} km²</div>
              <div className="text-[9px] text-slate-500 mono">{(calcAreaSqKm * 247.105).toFixed(0)} ac</div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 leading-relaxed bg-slate-900 p-2 rounded-sm border border-slate-800/80 mono">
            Center: [{currentCoordinates[0].toFixed(3)}°, {currentCoordinates[1].toFixed(3)}°]. Click map to inspect coordinates & measure.
          </div>
        </div>
      )}

      {/* Tab 2: Buffer Analysis */}
      {activeTab === 'buffer' && (
        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between items-center text-slate-300 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800 pb-1.5">
            <span>Proximity Buffer Zone</span>
            <span className="text-[10px] text-sky-400 mono">{bufferRadius} km</span>
          </div>

          <div>
            <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-bold uppercase tracking-wider">
              <span>Radius (Geodesic Circle):</span>
              <span className="text-sky-400 mono">{bufferRadius} km</span>
            </div>
            <input
              type="range"
              min="1"
              max="25"
              step="1"
              value={bufferRadius}
              onChange={(e) => setBufferRadius(Number(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-sky-500"
            />
            <div className="flex justify-between text-[9px] text-slate-500 mt-1 mono">
              <span>1 km</span>
              <span>10 km</span>
              <span>25 km</span>
            </div>
          </div>

          <div className="p-2 bg-slate-900 border border-slate-800 rounded text-[10px] mono text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Calculated Area:</span>
              <span className="text-sky-400 font-bold">{(Math.PI * bufferRadius * bufferRadius).toFixed(1)} km²</span>
            </div>
            <div className="flex justify-between">
              <span>Center Lat/Lng:</span>
              <span className="text-slate-200">[{currentCoordinates[0].toFixed(2)}°, {currentCoordinates[1].toFixed(2)}°]</span>
            </div>
          </div>

          <button
            onClick={handleBufferClick}
            className={`w-full py-1.5 font-bold uppercase tracking-widest text-[10px] rounded-sm transition-all flex items-center justify-center gap-1.5 ${
              bufferFeedback
                ? 'bg-emerald-500 text-slate-950 font-black'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-md'
            }`}
          >
            {bufferFeedback ? (
              <>
                <Check className="w-3.5 h-3.5 text-slate-950" />
                <span>Buffer Zone Added to Map!</span>
              </>
            ) : (
              <>
                <Radio className="w-3.5 h-3.5" />
                <span>Generate Buffer Zone Layer</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Tab 3: Terrain Elevation Profiler */}
      {activeTab === 'elevation' && (
        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between items-center text-slate-300 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800 pb-1.5">
            <span>Terrain Elevation Profile</span>
            <span className="text-[10px] text-sky-400 mono">15km Cut</span>
          </div>

          <div className="h-28 w-full bg-slate-900 p-2 rounded-sm border border-slate-800">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dynamicElevationData}>
                <defs>
                  <linearGradient id="elevationGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="distanceKm" stroke="#64748b" tick={{ fontSize: 8 }} unit="km" />
                <YAxis stroke="#64748b" tick={{ fontSize: 8 }} unit="m" domain={['dataMin - 10', 'dataMax + 10']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '4px', fontSize: '10px' }}
                />
                <Area type="monotone" dataKey="elevationM" stroke="#38bdf8" fillOpacity={1} fill="url(#elevationGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[10px] mono">
            <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Valley / Min:</span>
              <span className="text-slate-200 font-bold">{elevStats.min}m MSL</span>
            </div>
            <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Peak / Max:</span>
              <span className="text-emerald-400 font-bold">{elevStats.max}m MSL</span>
            </div>
            <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Mean Elevation:</span>
              <span className="text-sky-400 font-bold">{elevStats.avg}m MSL</span>
            </div>
            <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Relief Delta (Δh):</span>
              <span className="text-cyan-400 font-bold">{elevStats.delta}m</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Multispectral Band Combinations */}
      {activeTab === 'bands' && (
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-300 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800 pb-1.5">
            <span>Satellite Band Presets</span>
            <span className="text-[10px] text-sky-400 mono">Spectral Filter</span>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {bandOptions.map(band => (
              <button
                key={band.id}
                onClick={() => onSelectBandCombination(band.id)}
                className={`w-full text-left p-2 rounded-sm border transition-all flex items-start justify-between ${
                  selectedBandCombination === band.id
                    ? 'bg-sky-950/80 border-sky-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold text-[10px] text-slate-100 uppercase tracking-wide flex items-center gap-1">
                    {selectedBandCombination === band.id && <Zap className="w-3 h-3 text-sky-400 fill-sky-400" />}
                    <span>{band.label}</span>
                  </div>
                  <div className="text-[9px] text-slate-400 mono mt-0.5">{band.detail}</div>
                </div>
                {selectedBandCombination === band.id && (
                  <Check className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

