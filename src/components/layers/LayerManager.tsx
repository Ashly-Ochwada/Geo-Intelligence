import React, { useState, useRef } from 'react';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  Sliders, 
  Plus, 
  Trash2, 
  Upload, 
  Info, 
  Check, 
  ChevronDown, 
  ChevronRight,
  Database,
  Satellite,
  FileCode,
  MapPin,
  Sparkles,
  FileText
} from 'lucide-react';
import { SpatialLayer } from '../../types';

interface LayerManagerProps {
  layers: SpatialLayer[];
  onToggleVisibility: (id: string) => void;
  onChangeOpacity: (id: string, opacity: number) => void;
  onAddCustomLayer: (newLayer: SpatialLayer, targetCoords?: [number, number]) => void;
  onDeleteLayer: (id: string) => void;
  onClose: () => void;
}

// Utility to calculate bounding box / centroid of any GeoJSON
export function extractGeoJsonCentroid(geoJson: any): [number, number] | null {
  try {
    const coords: [number, number][] = [];
    
    const extract = (geom: any) => {
      if (!geom) return;
      if (geom.type === 'Point' && Array.isArray(geom.coordinates)) {
        coords.push([geom.coordinates[1], geom.coordinates[0]]);
      } else if ((geom.type === 'LineString' || geom.type === 'MultiPoint') && Array.isArray(geom.coordinates)) {
        geom.coordinates.forEach((c: any) => {
          if (Array.isArray(c) && c.length >= 2) coords.push([c[1], c[0]]);
        });
      } else if ((geom.type === 'Polygon' || geom.type === 'MultiLineString') && Array.isArray(geom.coordinates)) {
        geom.coordinates.forEach((ring: any) => {
          if (Array.isArray(ring)) {
            ring.forEach((c: any) => {
              if (Array.isArray(c) && c.length >= 2) coords.push([c[1], c[0]]);
            });
          }
        });
      } else if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates)) {
        geom.coordinates.forEach((poly: any) => {
          if (Array.isArray(poly)) {
            poly.forEach((ring: any) => {
              if (Array.isArray(ring)) {
                ring.forEach((c: any) => {
                  if (Array.isArray(c) && c.length >= 2) coords.push([c[1], c[0]]);
                });
              }
            });
          }
        });
      }
    };

    if (geoJson.type === 'FeatureCollection' && Array.isArray(geoJson.features)) {
      geoJson.features.forEach((f: any) => extract(f.geometry));
    } else if (geoJson.type === 'Feature') {
      extract(geoJson.geometry);
    } else {
      extract(geoJson);
    }

    if (coords.length > 0) {
      let minLat = coords[0][0], maxLat = coords[0][0];
      let minLng = coords[0][1], maxLng = coords[0][1];
      
      coords.forEach(([lat, lng]) => {
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
      });

      return [(minLat + maxLat) / 2, (minLng + maxLng) / 2];
    }
  } catch (e) {
    console.warn('Could not extract centroid:', e);
  }
  return null;
}

export const LayerManager: React.FC<LayerManagerProps> = ({
  layers,
  onToggleVisibility,
  onChangeOpacity,
  onAddCustomLayer,
  onDeleteLayer,
  onClose
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedLayerId, setExpandedLayerId] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Custom Layer Upload State
  const [newLayerName, setNewLayerName] = useState('');
  const [newLayerCategory, setNewLayerCategory] = useState<'Environment' | 'Infrastructure' | 'Agriculture' | 'Climate' | 'Satellite'>('Environment');
  const [geoJsonInput, setGeoJsonInput] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['All', 'Satellite', 'Environment', 'Infrastructure', 'Climate', 'Agriculture'];

  const filteredLayers = layers.filter(
    l => selectedCategory === 'All' || l.category === selectedCategory
  );

  // Parse uploaded file object
  const processFile = (file: File) => {
    setSelectedFileName(file.name);
    setUploadError(null);

    if (!newLayerName.trim()) {
      setNewLayerName(file.name.replace(/\.[^/.]+$/, ""));
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        setGeoJsonInput(text);
      } catch (err) {
        setUploadError('Failed to read file contents.');
      }
    };
    reader.onerror = () => setUploadError('Error reading spatial file.');
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Load Preset GeoJSON Locations
  const handleLoadPreset = (presetKey: 'paris' | 'tokyo' | 'kenya') => {
    let presetData: any;
    let name = '';
    let category: 'Environment' | 'Infrastructure' | 'Agriculture' | 'Climate' | 'Satellite' = 'Environment';

    if (presetKey === 'paris') {
      name = 'Paris Eiffel Urban Corridor Sector';
      category = 'Infrastructure';
      presetData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: { name: 'Eiffel Urban Boundary', areaSqKm: 12.4 },
            geometry: {
              type: 'Polygon',
              coordinates: [[
                [2.33, 48.87],
                [2.37, 48.87],
                [2.37, 48.84],
                [2.33, 48.84],
                [2.33, 48.87]
              ]]
            }
          }
        ]
      };
    } else if (presetKey === 'tokyo') {
      name = 'Tokyo Bay Waterfront Port Zone';
      category = 'Infrastructure';
      presetData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: { name: 'Tokyo Bay Maritime Zone', status: 'Monitored' },
            geometry: {
              type: 'Polygon',
              coordinates: [[
                [139.73, 35.69],
                [139.78, 35.69],
                [139.78, 35.64],
                [139.73, 35.64],
                [139.73, 35.69]
              ]]
            }
          }
        ]
      };
    } else {
      name = 'Kenya Savannah Wildlife Corridor';
      category = 'Environment';
      presetData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: { name: 'Nairobi Wildlife Reserve', biome: 'Savannah' },
            geometry: {
              type: 'Polygon',
              coordinates: [[
                [36.80, -1.27],
                [36.88, -1.27],
                [36.88, -1.33],
                [36.80, -1.33],
                [36.80, -1.27]
              ]]
            }
          }
        ]
      };
    }

    setNewLayerName(name);
    setNewLayerCategory(category);
    setGeoJsonInput(JSON.stringify(presetData, null, 2));
  };

  const handleProcessGeoJsonUpload = () => {
    setUploadError(null);
    const layerTitle = newLayerName.trim() || selectedFileName || 'Custom Uploaded Layer';

    try {
      let parsedPayload: any;
      if (!geoJsonInput.trim()) {
        // Fallback default zone around San Francisco
        parsedPayload = {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: { name: `${layerTitle} Zone` },
              geometry: {
                type: 'Polygon',
                coordinates: [[
                  [-122.42, 37.76],
                  [-122.38, 37.76],
                  [-122.38, 37.79],
                  [-122.42, 37.79],
                  [-122.42, 37.76]
                ]]
              }
            }
          ]
        };
      } else {
        parsedPayload = JSON.parse(geoJsonInput);
      }

      // Extract center centroid
      const centroid = extractGeoJsonCentroid(parsedPayload) || [-3.10, -60.02];

      const createdLayer: SpatialLayer = {
        id: `custom-layer-${Date.now()}`,
        name: layerTitle,
        description: `Uploaded dataset centered at [${centroid[0].toFixed(3)}°, ${centroid[1].toFixed(3)}°]`,
        type: 'vector',
        visible: true,
        opacity: 0.85,
        color: '#38bdf8',
        category: newLayerCategory,
        dateCaptured: new Date().toISOString().split('T')[0],
        geoJsonData: parsedPayload
      };

      // Add custom layer and zoom to location!
      onAddCustomLayer(createdLayer, centroid);
      setShowUploadModal(false);
      setNewLayerName('');
      setGeoJsonInput('');
      setSelectedFileName(null);
    } catch (err: any) {
      setUploadError('Invalid GeoJSON syntax. Please check file format or JSON syntax.');
    }
  };

  return (
    <div className="w-full max-w-md h-full bg-slate-950/95 border-l border-slate-800 text-slate-100 flex flex-col shadow-2xl z-30 select-none">
      
      {/* HUD Header */}
      <div className="p-4 border-b border-slate-800/90 flex items-center justify-between bg-slate-900/60 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-sky-500 rounded-sm flex items-center justify-center text-slate-950 font-bold shadow-sm shadow-sky-500/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-xs uppercase tracking-widest text-white">SPATIAL DATA LAYERS</h2>
            <p className="text-[10px] text-sky-400 mono leading-none mt-0.5">ACTIVE STREAM // {layers.length} SOURCES</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded bg-slate-800/80 border border-slate-700/60 transition-all"
        >
          ✕
        </button>
      </div>

      {/* Category Filter & Upload Trigger */}
      <div className="p-3 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-sky-500 text-slate-950 font-extrabold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="px-3 py-1 bg-sky-500 hover:bg-sky-400 text-slate-950 text-[10px] font-bold uppercase tracking-widest rounded-sm flex items-center gap-1 shrink-0 shadow-sm transition-all"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload</span>
        </button>
      </div>

      {/* Layers List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredLayers.map(layer => {
          const isExpanded = expandedLayerId === layer.id;

          return (
            <div
              key={layer.id}
              className={`rounded-sm border transition-all ${
                layer.visible
                  ? 'bg-slate-900/80 border-slate-700/80 border-l-2 border-l-sky-500 shadow-md'
                  : 'bg-slate-950/60 border-slate-800/80 opacity-60'
              }`}
            >
              {/* Card Main Row */}
              <div className="p-2.5 flex items-center justify-between gap-2">
                
                {/* Toggle Eye Button */}
                <button
                  onClick={() => onToggleVisibility(layer.id)}
                  className={`p-1.5 rounded-sm border transition-all ${
                    layer.visible
                      ? 'bg-sky-950 border-sky-600 text-sky-400'
                      : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                  title={layer.visible ? 'Hide Layer' : 'Show Layer'}
                >
                  {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>

                {/* Layer Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span 
                      className="w-2 h-2 rounded-full shrink-0" 
                      style={{ backgroundColor: layer.color || '#0ea5e9' }}
                    />
                    <h3 className="text-xs font-semibold text-slate-100 truncate">
                      {layer.name}
                    </h3>
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 mono">
                    {layer.description}
                  </p>
                </div>

                {/* Expand Chevron */}
                <button
                  onClick={() => setExpandedLayerId(isExpanded ? null : layer.id)}
                  className="p-1 text-slate-400 hover:text-slate-200"
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              </div>

              {/* Expanded Slider & Metadata */}
              {isExpanded && (
                <div className="px-3 pb-3 pt-1 border-t border-slate-800 space-y-2.5 bg-slate-950/80">
                  
                  {/* Opacity Control */}
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-medium mb-1 mono">
                      <span>Layer Opacity:</span>
                      <span className="text-sky-400 font-bold">{Math.round(layer.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={layer.opacity}
                      onChange={(e) => onChangeOpacity(layer.id, parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>

                  {/* Metadata readout */}
                  {layer.metadata && (
                    <div className="bg-slate-900/90 p-2 rounded border border-slate-800 text-[10px] space-y-1 mono">
                      {layer.metadata.source && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Source:</span>
                          <span className="text-slate-300 font-semibold">{layer.metadata.source}</span>
                        </div>
                      )}
                      {layer.metadata.satellite && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Satellite:</span>
                          <span className="text-sky-400 font-semibold">{layer.metadata.satellite}</span>
                        </div>
                      )}
                      {layer.metadata.resolution && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Resolution:</span>
                          <span className="text-emerald-400 font-semibold">{layer.metadata.resolution}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Delete custom layer */}
                  {layer.id.startsWith('custom-') && (
                    <button
                      onClick={() => onDeleteLayer(layer.id)}
                      className="w-full py-1 bg-red-950/60 hover:bg-red-900/80 text-red-400 border border-red-800/80 rounded-sm text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete Uploaded Layer</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* File Upload Modal with Drag & Drop and Instant Map Zoom */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/90 rounded-xl p-5 max-w-lg w-full shadow-2xl space-y-4 text-slate-100">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-sky-500 rounded-sm flex items-center justify-center text-slate-950">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-white">Upload Spatial Dataset File</h3>
                  <p className="text-[10px] text-sky-400 mono">GeoJSON, JSON, or Coordinate Vector File</p>
                </div>
              </div>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded border border-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              
              {/* Drag and Drop Zone */}
              <div>
                <label className="block text-slate-300 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                  Select or Drag Spatial File (.geojson, .json)
                </label>
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                    isDragOver 
                      ? 'border-sky-400 bg-sky-950/40 text-sky-200' 
                      : 'border-slate-700 hover:border-sky-500/80 bg-slate-950/80 text-slate-400'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,.geojson,.kml,.gpx,.csv,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <FileCode className="w-8 h-8 text-sky-400" />
                  <div>
                    <span className="font-bold text-slate-200 underline underline-offset-2">Click to browse file</span> or drag & drop here
                  </div>
                  <div className="text-[10px] text-slate-500 mono">
                    Supports GeoJSON, JSON FeatureCollections, or vector coordinates
                  </div>
                  {selectedFileName && (
                    <div className="mt-1 px-2.5 py-1 bg-sky-950 border border-sky-700 text-sky-300 rounded font-mono text-[11px] flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Loaded file: {selectedFileName}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Sample Quick Presets */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Quick Sample Spatial Presets</span>
                  <span className="text-[10px] text-sky-400 font-mono">1-Click Auto Zoom</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadPreset('paris')}
                    className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-left transition-colors"
                  >
                    <div className="font-bold text-[10px] text-slate-200 truncate">Paris Urban</div>
                    <div className="text-[9px] text-sky-400 mono">48.85°N, 2.35°E</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadPreset('tokyo')}
                    className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-left transition-colors"
                  >
                    <div className="font-bold text-[10px] text-slate-200 truncate">Tokyo Bay</div>
                    <div className="text-[9px] text-sky-400 mono">35.67°N, 139.6°E</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadPreset('kenya')}
                    className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-left transition-colors"
                  >
                    <div className="font-bold text-[10px] text-slate-200 truncate">Kenya Wildlife</div>
                    <div className="text-[9px] text-sky-400 mono">1.29°S, 36.82°E</div>
                  </button>
                </div>
              </div>

              {/* Dataset Name Input */}
              <div>
                <label className="block text-slate-300 font-bold uppercase tracking-wider text-[10px] mb-1">
                  Custom Dataset Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Field Boundary Polygon 2026"
                  value={newLayerName}
                  onChange={(e) => setNewLayerName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-100 text-xs focus:outline-none focus:border-sky-500 font-semibold"
                />
              </div>

              {/* Raw GeoJSON text area */}
              <div>
                <label className="block text-slate-300 font-bold uppercase tracking-wider text-[10px] mb-1">
                  Payload JSON Code (Auto-populated on file select)
                </label>
                <textarea
                  rows={4}
                  placeholder='{"type": "FeatureCollection", "features": [...] }'
                  value={geoJsonInput}
                  onChange={(e) => setGeoJsonInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-100 font-mono text-[10px] focus:outline-none focus:border-sky-500"
                />
              </div>

              {uploadError && (
                <div className="bg-red-950/80 border border-red-700 text-red-300 p-2 rounded text-xs mono">
                  ⚠️ {uploadError}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center pt-2 border-t border-slate-800">
              <div className="text-[10px] text-slate-500 mono">
                Auto-centers & zooms map on load
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 hover:text-white rounded text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleProcessGeoJsonUpload}
                  className="px-4 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 rounded text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Load & Zoom Map</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
