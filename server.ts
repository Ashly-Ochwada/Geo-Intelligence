import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI Client lazily/safely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing in system settings.');
    }
    return new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  };

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Geospatial Analytics Platform API',
      timestamp: new Date().toISOString()
    });
  });

  // AI Spatial Analysis Endpoint using Gemini 3.6 Flash
  app.post('/api/ai/analyze-spatial', async (req, res) => {
    try {
      const { locationName, coordinates, radiusKm, analysisType, customPrompt } = req.body;

      const ai = getGeminiClient();

      const promptText = `
You are an expert Geospatial Intelligence & Remote Sensing Analyst specializing in Earth observation satellite data (Sentinel-2, Landsat-9, PlanetScope), GIS spatial analysis, and environmental modeling.

Location: ${locationName || 'Unknown Region'}
Coordinates: Latitude ${coordinates ? coordinates[0] : 0}, Longitude ${coordinates ? coordinates[1] : 0}
Radius: ${radiusKm || 5} km
Analysis Category: ${analysisType || 'land_cover'}
${customPrompt ? `User Specific Focus: ${customPrompt}` : ''}

Provide a structured JSON response evaluating this geographic area based on satellite imagery parameters, multispectral indices (NDVI, NDWI, NBR), land cover classification, environmental risk factors, and actionable GIS recommendations.

Format your response strictly as valid JSON matching this schema:
{
  "title": "Short descriptive report title",
  "summary": "2-3 sentence executive overview of spatial findings",
  "location": "Location string",
  "coordinates": [lat, lng],
  "timestamp": "ISO timestamp string",
  "overallScore": number between 0 and 100 representing environmental/spatial health score,
  "landCoverDistribution": [
    { "category": "Category Name e.g. Dense Forest", "percentage": number, "areaSqKm": number, "color": "hex color code" }
  ],
  "keyInsights": [
    { "topic": "Topic Name", "detail": "Detailed insight explanation", "severity": "info" | "warning" | "critical" | "positive" }
  ],
  "changeDetection": {
    "period": "e.g. 2022 vs 2026 Comparison",
    "gainedPercent": number,
    "lostPercent": number,
    "netChangeSqKm": number,
    "primaryDriver": "Main cause of change"
  },
  "recommendations": [
    "Specific actionable recommendation 1",
    "Specific actionable recommendation 2",
    "Specific actionable recommendation 3"
  ]
}
Return ONLY the raw JSON object, without markdown formatting.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: promptText,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2
        }
      });

      const rawText = response.text || '{}';
      let parsedData;
      try {
        parsedData = JSON.parse(rawText);
      } catch (e) {
        // Fallback cleanup if markdown wrappers exist
        const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        parsedData = JSON.parse(cleaned);
      }

      res.json({ success: true, data: parsedData });
    } catch (error: any) {
      console.error('Error executing spatial Gemini AI analysis:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to complete spatial AI analysis'
      });
    }
  });

  // Vite development vs production server handling
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Geospatial Analytics Platform running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
