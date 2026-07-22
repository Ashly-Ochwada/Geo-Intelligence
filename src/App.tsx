import React, { useState } from 'react';
import * as turf from '@turf/turf';
import { Header } from './components/Header';
import { MapCanvas } from './components/map/MapCanvas';
import { LayerManager } from './components/layers/LayerManager';
import { SpatialToolsPanel } from './components/tools/SpatialToolsPanel';
import { AIAnalysisModal } from './components/ai/AIAnalysisModal';
import { AnalyticsDashboard } from './components/dashboard/AnalyticsDashboard';
import { ReportExporter } from './components/reports/ReportExporter';
import { INITIAL_LAYERS, SENSOR_STATIONS, DEFAULT_AI_RESULT } from './data/mockSpatialData';
import { MapMode, IndustryVertical, SpatialLayer, SensorStation, AIAnalysisResult } from './types';

export default function App() {
  const [currentMode, setCurrentMode] = useState<MapMode>('2d');
  const [activeIndustry, setActiveIndustry] = useState<IndustryVertical>('overview');
  const [locationName, setLocationName] = useState<string>('Amazon Rainforest Basin, Manaus');
  const [centerCoordinates, setCenterCoordinates] = useState<[number, number]>([-3.10, -60.02]);
  const [zoomLevel, setZoomLevel] = useState<number>(10);

  const [layers, setLayers] = useState<SpatialLayer[]>(INITIAL_LAYERS);
  const [sensorStations, setSensorStations] = useState<SensorStation[]>(SENSOR_STATIONS);
  const [activeBaseMap, setActiveBaseMap] = useState<'satellite' | 'dark' | 'topo' | 'osm'>('satellite');
  const [timelineYear, setTimelineYear] = useState<number>(2026);
  const [selectedBandCombination, setSelectedBandCombination] = useState<string>('truecolor');

  // Drawers & Modals Toggle State
  const [showLayerDrawer, setShowLayerDrawer] = useState<boolean>(false);
  const [showAIModal, setShowAIModal] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);

  // AI Result State
  const [aiResult, setAiResult] = useState<AIAnalysisResult>(DEFAULT_AI_RESULT);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Handle Location Search & Fly-to
  const handleSearchLocation = (name: string, lat: number, lng: number) => {
    setLocationName(name);
    setCenterCoordinates([lat, lng]);
    setZoomLevel(11);
  };

  // Handle Industry Vertical Switch
  const handleSelectIndustry = (industry: IndustryVertical) => {
    setActiveIndustry(industry);

    switch (industry) {
      case 'agriculture':
        handleSearchLocation('Iowa Corn Belt Agricultural Hub', 41.60, -93.60);
        break;
      case 'forestry':
        handleSearchLocation('Amazon Rainforest Basin, Manaus', -3.10, -60.02);
        break;
      case 'urban':
        handleSearchLocation('San Francisco & Silicon Valley', 37.77, -122.42);
        break;
      case 'disaster':
        handleSearchLocation('Sierra Nevada Alpine Ridge', 37.20, -119.25);
        break;
      case 'energy':
        handleSearchLocation('Benban Solar Park Sector', 24.45, 32.74);
        break;
      default:
        break;
    }
  };

  // Layer Management Handlers
  const handleToggleVisibility = (id: string) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, visible: !l.visible } : l));
  };

  const handleChangeOpacity = (id: string, opacity: number) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, opacity } : l));
  };

  const handleAddCustomLayer = (newLayer: SpatialLayer, targetCoords?: [number, number]) => {
    setLayers(prev => [newLayer, ...prev]);
    if (targetCoords && targetCoords[0] !== undefined && targetCoords[1] !== undefined) {
      setLocationName(newLayer.name);
      setCenterCoordinates(targetCoords);
      setZoomLevel(12);
    }
  };

  const handleDeleteLayer = (id: string) => {
    setLayers(prev => prev.filter(l => l.id !== id));
  };

  // Buffer Zone Generator Handler - Uses Turf.js for geodesic circle polygon
  const handleGenerateBuffer = (radiusKm: number) => {
    const centerPoint = [centerCoordinates[1], centerCoordinates[0]]; // [lng, lat] for Turf
    const circlePolygon = turf.circle(centerPoint, radiusKm, { units: 'kilometers', steps: 64 });
    
    circlePolygon.properties = {
      name: `${radiusKm}km Proximity Buffer Zone`,
      radiusKm,
      areaSqKm: (Math.PI * radiusKm * radiusKm).toFixed(2),
      centerLat: centerCoordinates[0].toFixed(4),
      centerLng: centerCoordinates[1].toFixed(4)
    };

    const createdLayer: SpatialLayer = {
      id: `custom-buffer-${Date.now()}`,
      name: `${radiusKm}km Geodesic Buffer`,
      description: `Generated ${radiusKm}km circular buffer around ${locationName} (${(Math.PI * radiusKm * radiusKm).toFixed(1)} km²)`,
      type: 'vector',
      visible: true,
      opacity: 0.65,
      color: '#38bdf8',
      category: 'Climate',
      dateCaptured: new Date().toISOString().split('T')[0],
      geoJsonData: circlePolygon
    };

    setLayers(prev => [createdLayer, ...prev]);
  };

  // Server-Side Gemini AI Spatial Analysis Trigger
  const handleRunAIAnalysis = async (customPrompt?: string) => {
    setIsAiLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-spatial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationName,
          coordinates: centerCoordinates,
          radiusKm: 5,
          analysisType: activeIndustry !== 'overview' ? activeIndustry : 'land_cover',
          customPrompt
        })
      });

      const json = await response.json();
      if (json.success && json.data) {
        setAiResult(json.data);
      }
    } catch (err) {
      console.error('Failed to run AI spatial analysis:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const visibleLayersCount = layers.filter(l => l.visible).length;

  return (
    <div className="w-screen h-screen flex flex-col bg-[#020617] text-slate-100 font-sans overflow-hidden select-none">
      
      {/* Top Header Navbar */}
      <Header
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        activeIndustry={activeIndustry}
        onSelectIndustry={handleSelectIndustry}
        onSearchLocation={handleSearchLocation}
        onOpenLayers={() => setShowLayerDrawer(prev => !prev)}
        onOpenAIModal={() => setShowAIModal(true)}
        onOpenReportModal={() => setShowReportModal(true)}
        visibleLayersCount={visibleLayersCount}
        onAddCustomLayer={handleAddCustomLayer}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex relative overflow-hidden">
        
        {/* Left Floating Spatial Measurement Tools */}
        {currentMode !== 'analytics' && (
          <div className="absolute top-4 left-4 z-20 hidden md:block">
            <SpatialToolsPanel
              currentCoordinates={centerCoordinates}
              onGenerateBuffer={handleGenerateBuffer}
              selectedBandCombination={selectedBandCombination}
              onSelectBandCombination={setSelectedBandCombination}
            />
          </div>
        )}

        {/* Core View Switcher */}
        {currentMode === 'analytics' ? (
          <AnalyticsDashboard />
        ) : (
          <MapCanvas
            layers={layers}
            sensorStations={sensorStations}
            mode={currentMode}
            centerCoordinates={centerCoordinates}
            zoomLevel={zoomLevel}
            selectedBandCombination={selectedBandCombination}
            onSelectBandCombination={setSelectedBandCombination}
            onSelectFeature={(feat) => {
              console.log('Selected feature:', feat);
            }}
            onSelectSensor={(sensor) => {
              console.log('Selected sensor:', sensor);
            }}
            onPointInspect={(coords) => {
              setCenterCoordinates(coords);
            }}
            activeBaseMap={activeBaseMap}
            onChangeBaseMap={setActiveBaseMap}
            timelineYear={timelineYear}
            onChangeTimelineYear={setTimelineYear}
          />
        )}

        {/* Right Slide-over Layer Manager Drawer */}
        {showLayerDrawer && (
          <div className="absolute top-0 right-0 bottom-0 z-30 shadow-2xl">
            <LayerManager
              layers={layers}
              onToggleVisibility={handleToggleVisibility}
              onChangeOpacity={handleChangeOpacity}
              onAddCustomLayer={handleAddCustomLayer}
              onDeleteLayer={handleDeleteLayer}
              onClose={() => setShowLayerDrawer(false)}
            />
          </div>
        )}
      </div>

      {/* AI Spatial Intelligence Modal */}
      {showAIModal && (
        <AIAnalysisModal
          locationName={locationName}
          coordinates={centerCoordinates}
          aiResult={aiResult}
          onRunAnalysis={handleRunAIAnalysis}
          isLoading={isAiLoading}
          onClose={() => setShowAIModal(false)}
        />
      )}

      {/* Report Exporter Modal */}
      {showReportModal && (
        <ReportExporter
          locationName={locationName}
          coordinates={centerCoordinates}
          aiResult={aiResult}
          onClose={() => setShowReportModal(false)}
        />
      )}
    </div>
  );
}

