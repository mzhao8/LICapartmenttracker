/**
 * Data ingestion script for LIC Apartment Hunter
 * Fetches real data from OpenStreetMap
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// ESM module path handling
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// LIC bounding box (slightly expanded for buffer)
const LIC_BOUNDS = {
  minLat: 40.730,
  maxLat: 40.760,
  minLng: -73.965,
  maxLng: -73.920,
};

// Use multiple Overpass mirrors for redundancy
const OVERPASS_ENDPOINTS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://z.overpass-api.de/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

interface GeoFeature {
  type: 'Feature';
  geometry: {
    type: string;
    coordinates: any;
  };
  properties: Record<string, any>;
}

interface GeoJSONCollection {
  type: 'FeatureCollection';
  features: GeoFeature[];
}

async function fetchOverpass(query: string): Promise<any> {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      console.log(`  Trying ${endpoint.split('//')[1].split('/')[0]}...`);
      const response = await fetch(endpoint, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      
      if (response.ok) {
        return await response.json();
      }
      console.log(`    Got ${response.status}, trying next...`);
    } catch (error: any) {
      console.log(`    Failed: ${error.message}, trying next...`);
    }
  }
  throw new Error('All Overpass endpoints failed');
}

async function fetchSubwayStops(): Promise<GeoFeature[]> {
  console.log('Fetching subway/train stations...');
  
  try {
    const query = `
      [out:json][timeout:25];
      (
        node["railway"="station"](${LIC_BOUNDS.minLat},${LIC_BOUNDS.minLng},${LIC_BOUNDS.maxLat},${LIC_BOUNDS.maxLng});
        node["railway"="halt"](${LIC_BOUNDS.minLat},${LIC_BOUNDS.minLng},${LIC_BOUNDS.maxLat},${LIC_BOUNDS.maxLng});
        node["station"="subway"](${LIC_BOUNDS.minLat},${LIC_BOUNDS.minLng},${LIC_BOUNDS.maxLat},${LIC_BOUNDS.maxLng});
      );
      out body;
    `;
    
    const data = await fetchOverpass(query);
    const features: GeoFeature[] = [];
    
    for (const element of data.elements) {
      if (element.type !== 'node') continue;
      
      features.push({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [element.lon, element.lat],
        },
        properties: {
          name: element.tags?.name || 'Station',
          railway: element.tags?.railway || '',
          network: element.tags?.network || '',
          operator: element.tags?.operator || '',
          id: features.length,
        },
      });
    }
    
    console.log(`  Found ${features.length} stations`);
    return features;
  } catch (error) {
    console.error('  Error:', error);
    return [];
  }
}

async function fetchGroceryStores(): Promise<GeoFeature[]> {
  console.log('Fetching grocery stores...');
  
  try {
    // Simpler query - just supermarkets first
    const query = `
      [out:json][timeout:25];
      (
        node["shop"~"supermarket|grocery|convenience"](${LIC_BOUNDS.minLat},${LIC_BOUNDS.minLng},${LIC_BOUNDS.maxLat},${LIC_BOUNDS.maxLng});
      );
      out body;
    `;
    
    const data = await fetchOverpass(query);
    const features: GeoFeature[] = [];
    
    for (const element of data.elements) {
      if (element.type !== 'node') continue;
      
      features.push({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [element.lon, element.lat],
        },
        properties: {
          name: element.tags?.name || 'Grocery Store',
          type: element.tags?.shop || 'store',
          brand: element.tags?.brand || '',
          id: features.length,
        },
      });
    }
    
    console.log(`  Found ${features.length} grocery stores`);
    return features;
  } catch (error) {
    console.error('  Error:', error);
    return [];
  }
}

async function fetchRoads(): Promise<GeoFeature[]> {
  console.log('Fetching major roads...');
  
  try {
    // Simpler query - just primary and secondary roads
    const query = `
      [out:json][timeout:25];
      (
        way["highway"~"primary|secondary"](${LIC_BOUNDS.minLat},${LIC_BOUNDS.minLng},${LIC_BOUNDS.maxLat},${LIC_BOUNDS.maxLng});
      );
      out geom;
    `;
    
    const data = await fetchOverpass(query);
    const features: GeoFeature[] = [];
    
    for (const element of data.elements) {
      if (element.type !== 'way' || !element.geometry) continue;
      
      const coords = element.geometry.map((node: { lat: number; lon: number }) => [
        node.lon,
        node.lat,
      ]);
      
      if (coords.length < 2) continue;
      
      features.push({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: coords,
        },
        properties: {
          name: element.tags?.name || 'Road',
          highway: element.tags?.highway || 'road',
          ref: element.tags?.ref || '',
          id: features.length,
        },
      });
    }
    
    console.log(`  Found ${features.length} road segments`);
    return features;
  } catch (error) {
    console.error('  Error:', error);
    return [];
  }
}

async function fetchRailLines(): Promise<GeoFeature[]> {
  console.log('Fetching rail lines (subway, elevated, regular rail)...');
  
  try {
    const query = `
      [out:json][timeout:25];
      (
        way["railway"~"subway|light_rail|rail|tram"](${LIC_BOUNDS.minLat},${LIC_BOUNDS.minLng},${LIC_BOUNDS.maxLat},${LIC_BOUNDS.maxLng});
      );
      out geom;
    `;
    
    const data = await fetchOverpass(query);
    const features: GeoFeature[] = [];
    
    for (const element of data.elements) {
      if (element.type !== 'way' || !element.geometry) continue;
      
      const coords = element.geometry.map((node: { lat: number; lon: number }) => [
        node.lon,
        node.lat,
      ]);
      
      if (coords.length < 2) continue;
      
      features.push({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: coords,
        },
        properties: {
          name: element.tags?.name || 'Rail Line',
          railway: element.tags?.railway || 'rail',
          operator: element.tags?.operator || '',
          tunnel: element.tags?.tunnel || 'no',
          bridge: element.tags?.bridge || 'no',
          id: features.length,
        },
      });
    }
    
    console.log(`  Found ${features.length} rail segments`);
    return features;
  } catch (error) {
    console.error('  Error:', error);
    return [];
  }
}

async function saveGeoJSON(filename: string, features: GeoFeature[]): Promise<void> {
  const collection: GeoJSONCollection = {
    type: 'FeatureCollection',
    features,
  };
  
  const outputPath = path.join(__dirname, '..', 'data', filename);
  fs.writeFileSync(outputPath, JSON.stringify(collection, null, 2));
  console.log(`  Saved ${filename} (${features.length} features)`);
}

async function main() {
  console.log('=== LIC Apartment Hunter Data Ingestion ===\n');
  console.log(`Area: Long Island City, NYC`);
  console.log(`Bounds: ${LIC_BOUNDS.minLat},${LIC_BOUNDS.minLng} to ${LIC_BOUNDS.maxLat},${LIC_BOUNDS.maxLng}\n`);
  
  // Fetch data with delays to avoid rate limiting
  const subwayStops = await fetchSubwayStops();
  await new Promise(r => setTimeout(r, 2000));
  
  const groceryStores = await fetchGroceryStores();
  await new Promise(r => setTimeout(r, 2000));
  
  const roads = await fetchRoads();
  await new Promise(r => setTimeout(r, 2000));
  
  const railLines = await fetchRailLines();
  
  console.log('\nSaving data files...');
  
  await Promise.all([
    saveGeoJSON('subway_stops.geojson', subwayStops),
    saveGeoJSON('grocery_stores.geojson', groceryStores),
    saveGeoJSON('major_roads.geojson', roads),
    saveGeoJSON('rail_lines.geojson', railLines),
  ]);
  
  console.log('\n=== Complete! ===');
  console.log(`Total features fetched:`);
  console.log(`  - Transit stations: ${subwayStops.length}`);
  console.log(`  - Grocery stores: ${groceryStores.length}`);
  console.log(`  - Major roads: ${roads.length}`);
  console.log(`  - Rail lines: ${railLines.length}`);
}

main().catch(console.error);
