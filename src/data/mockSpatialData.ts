import { SpatialLayer, SatelliteScene, SensorStation, ElevationPoint, AIAnalysisResult } from '../types';

export const INITIAL_LAYERS: SpatialLayer[] = [
  {
    id: 'sentinel2-truecolor',
    name: 'Sentinel-2 True Color (10m)',
    description: 'High-resolution natural color surface reflectance from Sentinel-2A/B Earth Observation satellite.',
    type: 'raster',
    tileType: 'xyz',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', // standard base
    visible: true,
    opacity: 0.9,
    color: '#3b82f6',
    category: 'Satellite',
    dateCaptured: '2026-07-15',
    resolution: '10 meter',
    metadata: {
      source: 'ESA Copernicus Program',
      satellite: 'Sentinel-2B',
      bandCombination: 'B04 (Red), B03 (Green), B02 (Blue)',
      cloudCover: 1.2,
      areaSqKm: 12500
    }
  },
  {
    id: 'ndvi-vegetation-index',
    name: 'NDVI Vegetation Health Index',
    description: 'Normalized Difference Vegetation Index calculating photosynthetically active biomass.',
    type: 'heatmap',
    visible: true,
    opacity: 0.75,
    color: '#22c55e',
    category: 'Environment',
    dateCaptured: '2026-07-18',
    resolution: '10 meter',
    metadata: {
      source: 'Copernicus Sentinel Hub',
      satellite: 'Sentinel-2A',
      bandCombination: '(B08 - B04) / (B08 + B04)',
      ndviMean: 0.68,
      areaSqKm: 8400
    },
    geoJsonData: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { name: 'High Biomass Forest Canopy', ndvi: 0.82, status: 'Healthy' },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-122.45, 37.75],
              [-122.40, 37.75],
              [-122.40, 37.80],
              [-122.45, 37.80],
              [-122.45, 37.75]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: { name: 'Agricultural Canopy Zone A', ndvi: 0.74, status: 'Optimal Crop' },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-93.65, 41.58],
              [-93.55, 41.58],
              [-93.55, 41.65],
              [-93.65, 41.65],
              [-93.65, 41.58]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: { name: 'Amazon Protected Canopy Zone', ndvi: 0.89, status: 'Dense Rainforest' },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-60.10, -3.15],
              [-59.90, -3.15],
              [-59.90, -3.00],
              [-60.10, -3.00],
              [-60.10, -3.15]
            ]]
          }
        }
      ]
    }
  },
  {
    id: 'amazon-deforestation-zone',
    name: 'Amazon Deforestation Alert Zones (2025-2026)',
    description: 'AI-detected canopy loss alerts and timber extraction monitoring vector polygons.',
    type: 'vector',
    visible: true,
    opacity: 0.8,
    color: '#ef4444',
    category: 'Environment',
    dateCaptured: '2026-07-20',
    metadata: {
      source: 'PRODES & DETER Satellite Monitoring',
      satellite: 'PlanetScope + Sentinel-1 SAR',
      areaSqKm: 342.5
    },
    geoJsonData: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            name: 'Recent Logging Clearcut #104',
            alertLevel: 'Critical High',
            lossAreaHa: 142.8,
            detectionDate: '2026-07-02',
            riskCategory: 'Illegal Road Access'
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-60.05, -3.12],
              [-60.01, -3.12],
              [-60.01, -3.08],
              [-60.05, -3.08],
              [-60.05, -3.12]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: {
            name: 'Canopy Thinning Hotspot #88',
            alertLevel: 'Moderate Warning',
            lossAreaHa: 89.2,
            detectionDate: '2026-06-28',
            riskCategory: 'Agricultural Expansion'
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-59.98, -3.05],
              [-59.94, -3.05],
              [-59.94, -3.01],
              [-59.98, -3.01],
              [-59.98, -3.05]
            ]]
          }
        }
      ]
    }
  },
  {
    id: 'urban-building-footprints',
    name: 'Urban Infrastructure & Building Footprints',
    description: '3D and 2D vector boundaries of urban infrastructure, solar arrays, and high-density zones.',
    type: 'vector',
    visible: false,
    opacity: 0.85,
    color: '#8b5cf6',
    category: 'Infrastructure',
    dateCaptured: '2026-05-10',
    metadata: {
      source: 'OpenStreetMap + LiDAR Aerial Survey',
      areaSqKm: 420
    },
    geoJsonData: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { name: 'Tech Innovation Hub', heightM: 45, usage: 'Commercial', solarStatus: 'Installed' },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-122.42, 37.77],
              [-122.41, 37.77],
              [-122.41, 37.78],
              [-122.42, 37.78],
              [-122.42, 37.77]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: { name: 'Bay Logistics Terminal', heightM: 18, usage: 'Industrial', solarStatus: 'Planned' },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-122.38, 37.73],
              [-122.36, 37.73],
              [-122.36, 37.75],
              [-122.38, 37.75],
              [-122.38, 37.73]
            ]]
          }
        }
      ]
    }
  },
  {
    id: 'water-index-ndwi',
    name: 'NDWI Water Index & Reservoir Level',
    description: 'Normalized Difference Water Index mapping coastal zones, inland rivers, and drought retention.',
    type: 'raster',
    visible: false,
    opacity: 0.7,
    color: '#06b6d4',
    category: 'Climate',
    dateCaptured: '2026-07-12',
    metadata: {
      source: 'Landsat-9 OLI-2',
      bandCombination: '(B03 - B06) / (B03 + B06)'
    }
  },
  {
    id: 'sierra-wildfire-burn-severity',
    name: 'Wildfire Burn Severity & Active Thermal Anomaly',
    description: 'Shortwave infrared (SWIR) thermal detections and Normalized Burn Ratio (NBR).',
    type: 'vector',
    visible: false,
    opacity: 0.9,
    color: '#f97316',
    category: 'Climate',
    dateCaptured: '2026-07-19',
    metadata: {
      source: 'VIIRS / MODIS Thermal Anomalies',
      areaSqKm: 185.4
    },
    geoJsonData: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { name: 'Creek Fire Perimeter', burnSeverity: 'High Severe', thermalIntensityK: 345 },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [-119.30, 37.15],
              [-119.20, 37.15],
              [-119.20, 37.25],
              [-119.30, 37.25],
              [-119.30, 37.15]
            ]]
          }
        }
      ]
    }
  }
];

export const SATELLITE_SCENES: SatelliteScene[] = [
  {
    id: 'sat-scene-01',
    satellite: 'Sentinel-2A',
    date: '2026-07-21',
    cloudCover: 0.8,
    resolution: '10m',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=400&q=80',
    locationName: 'Amazon Rainforest Basin, Manaus',
    bounds: [[-60.2, -3.2], [-59.8, -2.8]],
    bands: ['B02-Blue', 'B03-Green', 'B04-Red', 'B08-NIR', 'B11-SWIR1']
  },
  {
    id: 'sat-scene-02',
    satellite: 'Landsat-9',
    date: '2026-07-19',
    cloudCover: 2.1,
    resolution: '30m',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&q=80',
    locationName: 'San Francisco Bay Area & Silicon Valley',
    bounds: [[-122.6, 37.4], [-122.1, 37.9]],
    bands: ['Band 2-Blue', 'Band 3-Green', 'Band 4-Red', 'Band 5-NIR', 'Band 10-TIRS1']
  },
  {
    id: 'sat-scene-03',
    satellite: 'PlanetScope',
    date: '2026-07-22',
    cloudCover: 0.1,
    resolution: '3m SuperDove',
    thumbnail: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&q=80',
    locationName: 'Iowa Corn Belt Agricultural Hub',
    bounds: [[-93.8, 41.4], [-93.4, 41.8]],
    bands: ['RGB', 'RedEdge', 'NIR']
  },
  {
    id: 'sat-scene-04',
    satellite: 'Maxar WorldView-3',
    date: '2026-07-18',
    cloudCover: 0.0,
    resolution: '30cm Ultra-HD',
    thumbnail: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80',
    locationName: 'Sierra Nevada Alpine Ridge & Forestry',
    bounds: [[-119.5, 37.0], [-119.0, 37.4]],
    bands: ['Pan', 'Multispectral-8']
  }
];

export const SENSOR_STATIONS: SensorStation[] = [
  {
    id: 'sensor-01',
    name: 'Manaus Tropical Canopy Station #1',
    type: 'soil',
    lat: -3.10,
    lng: -60.02,
    status: 'online',
    readings: [
      { parameter: 'Soil Moisture VWC', value: 38.4, unit: '%', trend: 'stable' },
      { parameter: 'Canopy Temp', value: 28.2, unit: '°C', trend: 'up' },
      { parameter: 'CO2 Flux Rate', value: -12.4, unit: 'µmol/m²/s', trend: 'down' }
    ],
    lastUpdate: '5 mins ago'
  },
  {
    id: 'sensor-02',
    name: 'San Francisco Bay Tidal & Salinity Monitor',
    type: 'water_level',
    lat: 37.76,
    lng: -122.39,
    status: 'online',
    readings: [
      { parameter: 'Water Surface Level', value: 1.42, unit: 'meters MSL', trend: 'up' },
      { parameter: 'Salinity', value: 28.6, unit: 'PSU', trend: 'stable' },
      { parameter: 'Turbidity', value: 4.8, unit: 'NTU', trend: 'down' }
    ],
    lastUpdate: '2 mins ago'
  },
  {
    id: 'sensor-03',
    name: 'Des Moines Agro-IoT Weather Tower',
    type: 'weather',
    lat: 41.60,
    lng: -93.60,
    status: 'online',
    readings: [
      { parameter: 'Air Temperature', value: 26.5, unit: '°C', trend: 'up' },
      { parameter: 'Relative Humidity', value: 62, unit: '%', trend: 'down' },
      { parameter: 'Solar Irradiance', value: 890, unit: 'W/m²', trend: 'up' },
      { parameter: 'Precipitation 24h', value: 12.4, unit: 'mm', trend: 'stable' }
    ],
    lastUpdate: '1 min ago'
  }
];

export const SAMPLE_ELEVATION_PROFILE: ElevationPoint[] = [
  { distanceKm: 0.0, elevationM: 15, locationName: 'Coastal Plain Start' },
  { distanceKm: 2.5, elevationM: 42, locationName: 'Lowland Foothills' },
  { distanceKm: 5.0, elevationM: 128, locationName: 'Pine Ridge Ascent' },
  { distanceKm: 7.5, elevationM: 310, locationName: 'Saddle Overlook' },
  { distanceKm: 10.0, elevationM: 640, locationName: 'Alpine Summit Ridge' },
  { distanceKm: 12.5, elevationM: 520, locationName: 'East Ravine Drop' },
  { distanceKm: 15.0, elevationM: 380, locationName: 'Plateau Finish' }
];

export const DEFAULT_AI_RESULT: AIAnalysisResult = {
  title: 'Satellite Land Cover & Ecological Health Report',
  summary: 'Multispectral Sentinel-2 & Landsat-9 analysis reveals high vegetation vitality in core forest zones with localized land cover transition risks near infrastructure corridors.',
  location: 'Amazon Rainforest Basin, Manaus Sector',
  coordinates: [-3.10, -60.02],
  timestamp: '2026-07-22T14:55:00Z',
  overallScore: 82,
  landCoverDistribution: [
    { category: 'Dense Primary Forest', percentage: 64.5, areaSqKm: 806.2, color: '#16a34a' },
    { category: 'Secondary Vegetation / Crop', percentage: 18.2, areaSqKm: 227.5, color: '#84cc16' },
    { category: 'Water Bodies & Rivers', percentage: 9.8, areaSqKm: 122.5, color: '#0284c7' },
    { category: 'Urban & Built Infrastructure', percentage: 4.8, areaSqKm: 60.0, color: '#9333ea' },
    { category: 'Bare Soil & Cleared Land', percentage: 2.7, areaSqKm: 33.8, color: '#dc2626' }
  ],
  keyInsights: [
    {
      topic: 'Photosynthetic Vitality (NDVI)',
      detail: 'Mean NDVI across undisturbed forest canopy registers 0.84, confirming robust biomass productivity and carbon sequestration.',
      severity: 'positive'
    },
    {
      topic: 'Canopy Loss & Road Extraction',
      detail: 'AI object detection identified 2.7 km of unmapped secondary dirt access paths penetrating 4 km into protected forest buffer.',
      severity: 'warning'
    },
    {
      topic: 'Hydro-thermal Anomaly',
      detail: 'Surface water index (NDWI) indicates stable river discharge, but thermal IR channel shows +1.8°C localized heat island in cleared patches.',
      severity: 'info'
    }
  ],
  changeDetection: {
    period: '2022 vs 2026 Comparison (4-Year Window)',
    gainedPercent: 3.2,
    lostPercent: 4.8,
    netChangeSqKm: -20.0,
    primaryDriver: 'Selective timber extraction and smallholder pasture conversion'
  },
  recommendations: [
    'Deploy satellite-guided drone autonomous patrol over detected secondary access path at coords (-3.08, -60.03).',
    'Establish a 1.5 km buffer zone along river corridors to maintain hydrological ecosystem stability.',
    'Schedule automated Sentinel-1 SAR radar alerts to monitor cloud-covered rainy season logging activity.'
  ]
};
