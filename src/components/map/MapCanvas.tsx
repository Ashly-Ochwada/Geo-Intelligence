import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import * as turf from '@turf/turf';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  Ruler, 
  Square, 
  MapPin, 
  Maximize2, 
  Calendar, 
  Flame, 
  Activity, 
  Zap, 
  Info, 
  ChevronRight,
  Compass,
  Sliders,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';
import { SpatialLayer, SensorStation, MapMode } from '../../types';

interface MapCanvasProps {
  layers: SpatialLayer[];
  sensorStations: SensorStation[];
  mode: MapMode;
  centerCoordinates: [number, number]; // [lat, lng]
  zoomLevel: number;
  selectedBandCombination?: string;
  onSelectBandCombination?: (bands: string) => void;
  onSelectFeature: (feature: any) => void;
  onSelectSensor: (sensor: SensorStation) => void;
  onPointInspect: (coords: [number, number]) => void;
  activeBaseMap: 'satellite' | 'dark' | 'topo' | 'osm';
  onChangeBaseMap: (basemap: 'satellite' | 'dark' | 'topo' | 'osm') => void;
  timelineYear: number;
  onChangeTimelineYear: (year: number) => void;
}

const BASE_MAP_URLS = {
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
  topo: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
  osm: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
};

const BASE_MAP_ATTRIBUTIONS = {
  satellite: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
  dark: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  topo: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
  osm: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
};

export const MapCanvas: React.FC<MapCanvasProps> = ({
  layers,
  sensorStations,
  mode,
  centerCoordinates,
  zoomLevel,
  selectedBandCombination,
  onSelectBandCombination,
  onSelectFeature,
  onSelectSensor,
  onPointInspect,
  activeBaseMap,
  onChangeBaseMap,
  timelineYear,
  onChangeTimelineYear
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leftCompareMapContainerRef = useRef<HTMLDivElement>(null);
  const rightCompareMapContainerRef = useRef<HTMLDivElement>(null);

  const mapInstanceRef = useRef<L.Map | null>(null);
  const leftMapInstanceRef = useRef<L.Map | null>(null);
  const rightMapInstanceRef = useRef<L.Map | null>(null);

  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const vectorLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const sensorsLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const [activeTool, setActiveTool] = useState<'pan' | 'measure_distance' | 'measure_area' | 'inspect'>('pan');
  const [measureResult, setMeasureResult] = useState<string | null>(null);
  const [drawnPoints, setDrawnPoints] = useState<[number, number][]>([]);
  const [inspectedLocation, setInspectedLocation] = useState<{
    lat: number;
    lng: number;
    elevation: number;
    ndvi: number;
  } | null>(null);

  // Apply Spectral Band Filter to Tile Layer
  useEffect(() => {
    if (!tileLayerRef.current) return;
    const tileContainer = tileLayerRef.current.getContainer();
    if (!tileContainer) return;

    let filterStyle = 'none';
    switch (selectedBandCombination) {
      case 'falsecolor_ir':
        filterStyle = 'hue-rotate(-50deg) saturate(220%) contrast(125%)';
        break;
      case 'ndvi':
        filterStyle = 'hue-rotate(90deg) saturate(320%) contrast(140%) brightness(95%)';
        break;
      case 'ndwi':
        filterStyle = 'hue-rotate(180deg) saturate(280%) contrast(130%)';
        break;
      case 'swir_burn':
        filterStyle = 'hue-rotate(140deg) saturate(300%) contrast(160%) brightness(85%)';
        break;
      case 'truecolor':
      default:
        filterStyle = 'none';
        break;
    }

    tileContainer.style.filter = filterStyle;
  }, [selectedBandCombination, activeBaseMap]);

  // Initialize main map
  useEffect(() => {
    if (!mapContainerRef.current || mode === 'split-compare') return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: centerCoordinates,
        zoom: zoomLevel,
        zoomControl: false
      });

      mapInstanceRef.current = map;

      // Base tile layer
      const baseTile = L.tileLayer(BASE_MAP_URLS[activeBaseMap], {
        attribution: BASE_MAP_ATTRIBUTIONS[activeBaseMap],
        maxZoom: 19
      }).addTo(map);
      tileLayerRef.current = baseTile;

      // Groups for vectors & sensors
      const vectorGroup = L.layerGroup().addTo(map);
      const sensorGroup = L.layerGroup().addTo(map);

      vectorLayerGroupRef.current = vectorGroup;
      sensorsLayerGroupRef.current = sensorGroup;

      // Map Click Handler for measurement & inspection
      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        onPointInspect([lat, lng]);

        // Mock elevation and NDVI calculation based on coordinates
        const estElevation = Math.abs(Math.round(Math.sin(lat) * 450 + Math.cos(lng) * 320 + 85));
        const estNdvi = parseFloat((0.4 + Math.abs(Math.sin(lat * 5 + lng * 3)) * 0.48).toFixed(2));

        setInspectedLocation({
          lat,
          lng,
          elevation: estElevation,
          ndvi: estNdvi
        });
      });
    } else {
      mapInstanceRef.current.setView(centerCoordinates, zoomLevel);
    }

    return () => {
      // Clean up map instance if unmounted or switching mode
      if (mode === 'split-compare' && mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [mode]);

  // Update center when centerCoordinates or zoomLevel changes externally
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(centerCoordinates, zoomLevel, { duration: 1.2 });
    }
  }, [centerCoordinates, zoomLevel]);

  // Handle Base Map Switch
  useEffect(() => {
    if (mapInstanceRef.current && tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
      const newTile = L.tileLayer(BASE_MAP_URLS[activeBaseMap], {
        attribution: BASE_MAP_ATTRIBUTIONS[activeBaseMap],
        maxZoom: 19
      }).addTo(mapInstanceRef.current);
      tileLayerRef.current = newTile;
    }
  }, [activeBaseMap]);

  // Render Vector GeoJSON Layers and Sensor Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !vectorLayerGroupRef.current || !sensorsLayerGroupRef.current) return;

    // Clear previous
    vectorLayerGroupRef.current.clearLayers();
    sensorsLayerGroupRef.current.clearLayers();

    // Render Visible GeoJSON Layers
    layers.forEach(layer => {
      if (layer.visible && layer.geoJsonData) {
        const geoJsonLayer = L.geoJSON(layer.geoJsonData, {
          style: (feature) => ({
            color: layer.color || '#3b82f6',
            weight: 2,
            opacity: layer.opacity,
            fillColor: layer.color || '#3b82f6',
            fillOpacity: layer.opacity * 0.4
          }),
          onEachFeature: (feature, leafletLayer) => {
            const props = feature.properties || {};
            const title = props.name || layer.name;
            let popupContent = `<div class="p-2 max-w-xs">
              <div class="font-bold text-xs text-cyan-400 mb-1">${title}</div>
              <div class="text-[11px] text-slate-300 mb-2">${layer.description}</div>
              <div class="space-y-1 text-[10px] text-slate-400 font-mono border-t border-slate-700 pt-1">`;
            
            Object.entries(props).forEach(([k, v]) => {
              if (k !== 'name') {
                popupContent += `<div class="flex justify-between"><span>${k}:</span> <span class="text-slate-200 font-medium">${v}</span></div>`;
              }
            });
            popupContent += `</div></div>`;

            leafletLayer.bindPopup(popupContent);
            leafletLayer.on('click', () => onSelectFeature(feature));
          }
        });

        vectorLayerGroupRef.current?.addLayer(geoJsonLayer);
      }
    });

    // Render Sensor Markers
    sensorStations.forEach(sensor => {
      const customIcon = L.divIcon({
        className: 'custom-sensor-icon',
        html: `<div class="w-7 h-7 rounded-full bg-slate-900/90 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/30 animate-pulse">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
        </div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = L.marker([sensor.lat, sensor.lng], { icon: customIcon });

      const popupHtml = `<div class="p-2 min-w-[200px]">
        <div class="flex items-center gap-1.5 mb-1">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span class="font-bold text-xs text-slate-100">${sensor.name}</span>
        </div>
        <div class="text-[10px] text-slate-400 mb-2">Status: <span class="text-emerald-400 font-semibold uppercase">${sensor.status}</span> • ${sensor.lastUpdate}</div>
        <div class="space-y-1 border-t border-slate-700/80 pt-1">
          ${sensor.readings.map(r => `
            <div class="flex justify-between text-[11px]">
              <span class="text-slate-400">${r.parameter}:</span>
              <span class="text-slate-100 font-semibold">${r.value} ${r.unit}</span>
            </div>
          `).join('')}
        </div>
      </div>`;

      marker.bindPopup(popupHtml);
      marker.on('click', () => onSelectSensor(sensor));
      sensorsLayerGroupRef.current?.addLayer(marker);
    });

  }, [layers, sensorStations]);

  // Handle Dual Map initialization for Split Compare Mode
  useEffect(() => {
    if (mode !== 'split-compare') return;

    if (leftCompareMapContainerRef.current && rightCompareMapContainerRef.current) {
      if (!leftMapInstanceRef.current) {
        const leftMap = L.map(leftCompareMapContainerRef.current, {
          center: centerCoordinates,
          zoom: zoomLevel,
          zoomControl: false
        });
        L.tileLayer(BASE_MAP_URLS.dark, { maxZoom: 19 }).addTo(leftMap);
        leftMapInstanceRef.current = leftMap;
      }

      if (!rightMapInstanceRef.current) {
        const rightMap = L.map(rightCompareMapContainerRef.current, {
          center: centerCoordinates,
          zoom: zoomLevel,
          zoomControl: false
        });
        L.tileLayer(BASE_MAP_URLS.satellite, { maxZoom: 19 }).addTo(rightMap);
        rightMapInstanceRef.current = rightMap;
      }

      // Synchronize panning & zoom between dual maps
      const syncRight = () => {
        if (leftMapInstanceRef.current && rightMapInstanceRef.current) {
          rightMapInstanceRef.current.setView(
            leftMapInstanceRef.current.getCenter(),
            leftMapInstanceRef.current.getZoom(),
            { animate: false }
          );
        }
      };

      leftMapInstanceRef.current?.on('move', syncRight);

      return () => {
        leftMapInstanceRef.current?.off('move', syncRight);
      };
    }
  }, [mode, centerCoordinates, zoomLevel]);

  return (
    <div className="relative w-full h-full flex-1 min-h-[500px] overflow-hidden bg-slate-950">
      
      {/* 2D / Main Map View */}
      {mode !== 'split-compare' && (
        <div ref={mapContainerRef} className="w-full h-full z-0" />
      )}

      {/* Split Compare Mode View */}
      {mode === 'split-compare' && (
        <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-cyan-500/50 relative">
          
          {/* Left Panel: Historical / Reference Year (e.g., 2020) */}
          <div className="relative w-full h-full">
            <div className="absolute top-3 left-3 z-10 bg-slate-900/90 border border-slate-700 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-semibold text-cyan-400 shadow-xl flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Historical Baseline (2020 Satellite Capture)</span>
            </div>
            <div ref={leftCompareMapContainerRef} className="w-full h-full" />
          </div>

          {/* Right Panel: Current / Recent Imagery (2026) */}
          <div className="relative w-full h-full">
            <div className="absolute top-3 left-3 z-10 bg-slate-900/90 border border-emerald-500/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-400 shadow-xl flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Current Observation ({timelineYear} Sentinel-2)</span>
            </div>
            <div ref={rightCompareMapContainerRef} className="w-full h-full" />
          </div>

          {/* Center Divider Indicator */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none hidden md:block">
            <div className="bg-cyan-500 text-slate-950 font-bold text-[10px] px-2 py-1 rounded-full shadow-2xl uppercase tracking-widest border border-white">
              Swipe Compare
            </div>
          </div>
        </div>
      )}

      {/* Floating Map Controls & Base Layer Switcher */}
      {mode !== 'split-compare' && (
        <div className="absolute bottom-6 left-6 z-20 flex flex-col gap-2">
          {/* Base Layer Picker */}
          <div className="bg-slate-900/90 border border-slate-700/80 p-1.5 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 hidden sm:inline">
              Base
            </span>
            <button
              onClick={() => onChangeBaseMap('satellite')}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                activeBaseMap === 'satellite' 
                  ? 'bg-cyan-600 text-white shadow-md' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Satellite High-Res
            </button>
            <button
              onClick={() => onChangeBaseMap('dark')}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                activeBaseMap === 'dark' 
                  ? 'bg-cyan-600 text-white shadow-md' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Dark GIS
            </button>
            <button
              onClick={() => onChangeBaseMap('topo')}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                activeBaseMap === 'topo' 
                  ? 'bg-cyan-600 text-white shadow-md' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Terrain Topo
            </button>
            <button
              onClick={() => onChangeBaseMap('osm')}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                activeBaseMap === 'osm' 
                  ? 'bg-cyan-600 text-white shadow-md' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Street Map
            </button>
          </div>

          {/* Historical Timeline Slider */}
          <div className="bg-slate-900/90 border border-slate-700/80 px-3 py-2 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-3 max-w-sm">
            <Calendar className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold mb-1">
                <span>Satellite Epoch Timeline:</span>
                <span className="text-cyan-400 font-bold font-mono">{timelineYear}</span>
              </div>
              <input
                type="range"
                min="2018"
                max="2026"
                step="2"
                value={timelineYear}
                onChange={(e) => onChangeTimelineYear(Number(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[9px] text-slate-500 mt-0.5 font-mono">
                <span>2018</span>
                <span>2020</span>
                <span>2022</span>
                <span>2024</span>
                <span>2026</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Measurement & Coordinate Inspector Overlay Card */}
      {inspectedLocation && (
        <div className="absolute top-4 right-4 z-20 bg-slate-900/95 border border-slate-700 p-3.5 rounded-xl shadow-2xl backdrop-blur-md max-w-xs text-xs text-slate-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
            <div className="flex items-center gap-1.5 font-bold text-cyan-400">
              <MapPin className="w-4 h-4" />
              <span>Spatial Point Inspector</span>
            </div>
            <button 
              onClick={() => setInspectedLocation(null)}
              className="text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Latitude:</span>
              <span className="text-slate-100 font-semibold">{inspectedLocation.lat.toFixed(5)}°</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Longitude:</span>
              <span className="text-slate-100 font-semibold">{inspectedLocation.lng.toFixed(5)}°</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Estimated Elevation:</span>
              <span className="text-emerald-400 font-semibold">{inspectedLocation.elevation} meters MSL</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Calculated NDVI:</span>
              <span className="text-cyan-400 font-semibold">{inspectedLocation.ndvi} (Active Biomass)</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Spectral Band HUD Overlay */}
      {selectedBandCombination && selectedBandCombination !== 'truecolor' && (
        <div className="absolute top-4 right-4 z-20 bg-slate-950/95 border border-sky-500/80 p-3 rounded-md shadow-2xl backdrop-blur-md max-w-xs text-xs space-y-2 select-none">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <div className="flex items-center gap-1.5 font-bold text-sky-400 uppercase text-[10px] tracking-wider">
              <Zap className="w-3.5 h-3.5 text-sky-400 fill-sky-400" />
              <span>Preset: {selectedBandCombination.replace('_', ' ').toUpperCase()}</span>
            </div>
            {onSelectBandCombination && (
              <button
                onClick={() => onSelectBandCombination('truecolor')}
                className="text-slate-400 hover:text-white text-[10px] bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 transition-all hover:bg-slate-700"
              >
                Reset Natural RGB
              </button>
            )}
          </div>

          {selectedBandCombination === 'ndvi' && (
            <div>
              <div className="text-[9px] text-slate-400 font-mono mb-1">NDVI Vegetation Index (Chlorophyll Absorption)</div>
              <div className="h-2.5 w-full rounded-sm bg-gradient-to-r from-amber-700 via-yellow-500 via-lime-500 to-emerald-500 border border-slate-700"></div>
              <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-0.5">
                <span>Soil (-0.1)</span>
                <span>Sparse</span>
                <span>Dense Canopy (+0.8)</span>
              </div>
            </div>
          )}

          {selectedBandCombination === 'falsecolor_ir' && (
            <div>
              <div className="text-[9px] text-slate-400 font-mono mb-1">NIR False Color Reflectance (B08, B04, B03)</div>
              <div className="h-2.5 w-full rounded-sm bg-gradient-to-r from-slate-800 via-purple-600 via-pink-500 to-rose-500 border border-slate-700"></div>
              <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-0.5">
                <span>Urban / Water</span>
                <span>Scrub</span>
                <span>Active Canopy</span>
              </div>
            </div>
          )}

          {selectedBandCombination === 'ndwi' && (
            <div>
              <div className="text-[9px] text-slate-400 font-mono mb-1">NDWI Water & Moisture Index (B03, B08)</div>
              <div className="h-2.5 w-full rounded-sm bg-gradient-to-r from-amber-900 via-sky-600 to-blue-500 border border-slate-700"></div>
              <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-0.5">
                <span>Arid Soil</span>
                <span>Moist Soil</span>
                <span>Open Water Body</span>
              </div>
            </div>
          )}

          {selectedBandCombination === 'swir_burn' && (
            <div>
              <div className="text-[9px] text-slate-400 font-mono mb-1">SWIR Thermal & Burn Severity (B12, B08)</div>
              <div className="h-2.5 w-full rounded-sm bg-gradient-to-r from-purple-950 via-red-600 to-amber-400 border border-slate-700"></div>
              <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-0.5">
                <span>Burn Scar</span>
                <span>Vegetated</span>
                <span>Thermal Hotspot</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
