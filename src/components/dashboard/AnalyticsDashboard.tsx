import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TreePine, 
  Building2, 
  Droplets, 
  ShieldAlert, 
  Activity, 
  Globe2, 
  Zap, 
  Download,
  Calendar
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, 
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';

const NDVI_TREND_DATA = [
  { year: '2020 Q1', ndvi: 0.62, target: 0.65 },
  { year: '2021 Q1', ndvi: 0.64, target: 0.65 },
  { year: '2022 Q1', ndvi: 0.61, target: 0.65 },
  { year: '2023 Q1', ndvi: 0.66, target: 0.65 },
  { year: '2024 Q1', ndvi: 0.68, target: 0.65 },
  { year: '2025 Q1', ndvi: 0.67, target: 0.65 },
  { year: '2026 Q1', ndvi: 0.71, target: 0.65 }
];

const FOREST_LOSS_DATA = [
  { year: '2020', canopyClearedKm2: 84.2, reforestedKm2: 12.0 },
  { year: '2021', canopyClearedKm2: 92.5, reforestedKm2: 15.4 },
  { year: '2022', canopyClearedKm2: 78.0, reforestedKm2: 18.2 },
  { year: '2023', canopyClearedKm2: 65.4, reforestedKm2: 24.1 },
  { year: '2024', canopyClearedKm2: 52.1, reforestedKm2: 30.5 },
  { year: '2025', canopyClearedKm2: 41.0, reforestedKm2: 38.0 },
  { year: '2026', canopyClearedKm2: 28.5, reforestedKm2: 42.1 }
];

const LAND_COVER_PIE = [
  { name: 'Primary Forest Canopy', value: 64.5, color: '#16a34a' },
  { name: 'Agricultural Crops', value: 18.2, color: '#84cc16' },
  { name: 'Rivers & Water Bodies', value: 9.8, color: '#0284c7' },
  { name: 'Urban Built Infrastructure', value: 4.8, color: '#9333ea' },
  { name: 'Bare Soil & Cleared Land', value: 2.7, color: '#dc2626' }
];

const URBAN_GROWTH_DATA = [
  { year: '2020', buildingCount: 14200, solarInstalledPercent: 12 },
  { year: '2022', buildingCount: 16800, solarInstalledPercent: 22 },
  { year: '2024', buildingCount: 19500, solarInstalledPercent: 38 },
  { year: '2026', buildingCount: 22400, solarInstalledPercent: 54 }
];

export const AnalyticsDashboard: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-950 p-6 overflow-y-auto space-y-6 text-slate-100">
      
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            <h2 className="text-xl font-bold tracking-tight text-white">Geospatial Analytics & KPI Command Center</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time Earth observation time series, environmental indicators, and land cover metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-xs text-slate-300 font-mono flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>2020 &ndash; 2026 Multitemporal Span</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 shadow-lg">
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>Total Surface Monitored</span>
            <Globe2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">12,500 <span className="text-xs text-slate-400">km²</span></div>
          <div className="text-[10px] text-emerald-400 font-medium">100% Copernicus Sentinel-2 Coverage</div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 shadow-lg">
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>Mean NDVI Vitality</span>
            <TreePine className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">0.71</div>
          <div className="text-[10px] text-emerald-400 font-medium">+8.2% Above 5-Year Baseline</div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 shadow-lg">
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>Annual Deforestation Rate</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">-30.5%</div>
          <div className="text-[10px] text-emerald-400 font-medium">Net Reduction in Deforestation</div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 shadow-lg">
          <div className="flex justify-between items-center text-slate-400 text-xs">
            <span>Clean Energy Rooftop Solar</span>
            <Zap className="w-4 h-4 text-yellow-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-yellow-400">54%</div>
          <div className="text-[10px] text-yellow-400 font-medium">Urban Solar Adoption Index</div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: NDVI Vegetation Health Time Series */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm text-slate-100">NDVI Photosynthetic Vegetation Index Trend</h3>
              <p className="text-[11px] text-slate-400">Sentinel-2 10m NIR-Red band ratio across active monitoring sectors</p>
            </div>
            <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-800">
              Optimal Canopy
            </span>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={NDVI_TREND_DATA}>
                <XAxis dataKey="year" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} domain={[0.5, 0.8]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="ndvi" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} name="Observed NDVI" />
                <Line type="monotone" dataKey="target" stroke="#06b6d4" strokeWidth={2} strokeDasharray="5 5" name="Conservation Target" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Land Cover Distribution Pie */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm text-slate-100">Land Cover Classification Distribution</h3>
              <p className="text-[11px] text-slate-400">Percentage share of surface cover categories</p>
            </div>
            <span className="text-[10px] font-mono bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-800">
              AI Classified
            </span>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={LAND_COVER_PIE}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {LAND_COVER_PIE.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Legend formatter={(value) => <span className="text-xs text-slate-300">{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Forest Loss vs Reforestation Rate */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm text-slate-100">Canopy Deforestation vs Reforestation (km²)</h3>
              <p className="text-[11px] text-slate-400">Comparing annual cleared land vs active ecological regrowth</p>
            </div>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={FOREST_LOSS_DATA}>
                <XAxis dataKey="year" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="canopyClearedKm2" fill="#ef4444" name="Canopy Cleared (km²)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reforestedKm2" fill="#22c55e" name="Reforested / Restored (km²)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Urban Infrastructure & Solar Expansion */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm text-slate-100">Urban Sprawl & Clean Energy Adoption</h3>
              <p className="text-[11px] text-slate-400">Building footprint count expansion vs rooftop solar installation</p>
            </div>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={URBAN_GROWTH_DATA}>
                <defs>
                  <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eab308" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#eab308" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="year" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="solarInstalledPercent" stroke="#eab308" fillOpacity={1} fill="url(#solarGrad)" name="Solar Rooftop %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
