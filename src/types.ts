export type MapMode = '2d' | '3d' | 'split-compare' | 'analytics';

export type IndustryVertical = 
  | 'overview'
  | 'agriculture'
  | 'forestry'
  | 'urban'
  | 'energy'
  | 'disaster'
  | 'mining';

export interface SpatialFeature {
  id: string;
  name: string;
  category: string;
  type: 'Point' | 'LineString' | 'Polygon';
  coordinates: any;
  properties: Record<string, any>;
}

export interface SpatialLayer {
  id: string;
  name: string;
  description: string;
  type: 'raster' | 'vector' | 'heatmap' | 'satellite' | 'sensor';
  url?: string;
  tileType?: 'xyz' | 'wms' | 'cog';
  geoJsonData?: any;
  visible: boolean;
  opacity: number;
  color?: string;
  category: 'Environment' | 'Infrastructure' | 'Agriculture' | 'Climate' | 'Satellite';
  dateCaptured?: string;
  resolution?: string;
  metadata?: {
    source?: string;
    satellite?: string;
    bandCombination?: string;
    cloudCover?: number;
    ndviMean?: number;
    areaSqKm?: number;
  };
}

export interface SatelliteScene {
  id: string;
  satellite: 'Sentinel-2A' | 'Landsat-9' | 'PlanetScope' | 'Maxar WorldView-3';
  date: string;
  cloudCover: number;
  resolution: string;
  thumbnail: string;
  locationName: string;
  bounds: [[number, number], [number, number]];
  bands: string[];
}

export interface MeasurementResult {
  id: string;
  type: 'distance' | 'area' | 'buffer';
  value: number; // in meters or sq meters
  formattedValue: string;
  coordinates: [number, number][];
  createdAt: string;
}

export interface ElevationPoint {
  distanceKm: number;
  elevationM: number;
  locationName?: string;
}

export interface AIAnalysisRequest {
  locationName: string;
  coordinates: [number, number]; // lat, lng
  radiusKm: number;
  analysisType: 'land_cover' | 'change_detection' | 'deforestation_risk' | 'urban_sprawl' | 'water_security' | 'crop_health';
  dateRange?: string;
  customPrompt?: string;
}

export interface AIAnalysisResult {
  title: string;
  summary: string;
  location: string;
  coordinates: [number, number];
  timestamp: string;
  overallScore: number; // 0-100 environmental index
  landCoverDistribution: {
    category: string;
    percentage: number;
    areaSqKm: number;
    color: string;
  }[];
  keyInsights: {
    topic: string;
    detail: string;
    severity: 'info' | 'warning' | 'critical' | 'positive';
  }[];
  changeDetection?: {
    period: string;
    gainedPercent: number;
    lostPercent: number;
    netChangeSqKm: number;
    primaryDriver: string;
  };
  recommendations: string[];
}

export interface SensorStation {
  id: string;
  name: string;
  type: 'weather' | 'soil' | 'water_level' | 'air_quality';
  lat: number;
  lng: number;
  status: 'online' | 'warning' | 'offline';
  readings: {
    parameter: string;
    value: string | number;
    unit: string;
    trend: 'up' | 'down' | 'stable';
  }[];
  lastUpdate: string;
}
