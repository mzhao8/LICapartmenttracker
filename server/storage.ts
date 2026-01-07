import { type User, type InsertUser, type ConditionConfig, type HexCell, type Boundary, type GeoFeature } from "@shared/schema";
import { randomUUID } from "crypto";
import * as h3 from "h3-js";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

// ESM module path handling
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// LIC boundary polygon (approximate)
const LIC_BOUNDARY_COORDS = [
  [-73.9600, 40.7350],
  [-73.9600, 40.7550],
  [-73.9250, 40.7550],
  [-73.9250, 40.7350],
  [-73.9600, 40.7350],
];

// Pre-defined boundaries
const boundaries: Boundary[] = [
  {
    id: 'lic',
    name: 'Long Island City',
    geometry: {
      type: 'Polygon',
      coordinates: [LIC_BOUNDARY_COORDS],
    },
  },
];

// Cached data layers (loaded from real GeoJSON files)
let cachedSubwayStops: GeoFeature[] = [];
let cachedGroceryStores: GeoFeature[] = [];
let cachedRailLines: GeoFeature[] = [];
let cachedMajorRoads: GeoFeature[] = [];
let cachedFloodZones: GeoFeature[] = [];
let cachedTrees: GeoFeature[] = [];
let cachedNoiseComplaints: GeoFeature[] = [];
let cachedConstructionPermits: GeoFeature[] = [];

// Load GeoJSON file
function loadGeoJSON(filename: string): GeoFeature[] {
  try {
    const filePath = path.join(__dirname, 'data', filename);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const data = JSON.parse(content);
      console.log(`Loaded ${data.features?.length || 0} features from ${filename}`);
      return data.features || [];
    }
  } catch (error) {
    console.error(`Error loading ${filename}:`, error);
  }
  return [];
}

// Initialize cached data from GeoJSON files or generate mock data as fallback
function initializeCachedData() {
  console.log('Loading GeoJSON data files...');
  
  // Load real data from GeoJSON files
  cachedSubwayStops = loadGeoJSON('subway_stops.geojson');
  cachedGroceryStores = loadGeoJSON('grocery_stores.geojson');
  cachedRailLines = loadGeoJSON('rail_lines.geojson');
  cachedMajorRoads = loadGeoJSON('major_roads.geojson');
  
  // Fallback to mock data if files don't exist or are empty
  if (cachedSubwayStops.length === 0) {
    console.log('Using mock subway stops');
    cachedSubwayStops = [
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9425, 40.7477] }, properties: { name: 'Court Square', lines: ['7', 'E', 'M', 'G'] } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9490, 40.7427] }, properties: { name: 'Hunters Point Ave', lines: ['7'] } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9437, 40.7527] }, properties: { name: 'Queensboro Plaza', lines: ['7', 'N', 'W'] } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9500, 40.7440] }, properties: { name: 'Vernon Blvd-Jackson Ave', lines: ['7'] } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9361, 40.7510] }, properties: { name: 'Queens Plaza', lines: ['E', 'M', 'R'] } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9327, 40.7447] }, properties: { name: '21st St-Queensbridge', lines: ['F'] } },
    ];
  }

  if (cachedGroceryStores.length === 0) {
    console.log('Using mock grocery stores');
    cachedGroceryStores = [
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9442, 40.7460] }, properties: { name: 'Food Cellar & Co', type: 'supermarket' } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9380, 40.7505] }, properties: { name: 'Stop & Shop', type: 'supermarket' } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9485, 40.7420] }, properties: { name: 'Foodtown', type: 'supermarket' } },
    ];
  }

  if (cachedRailLines.length === 0) {
    console.log('Using mock rail lines');
    cachedRailLines = [
      {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: [[-73.9580, 40.7385], [-73.9500, 40.7440], [-73.9437, 40.7527], [-73.9380, 40.7545]]
        },
        properties: { line: '7', type: 'subway' }
      },
    ];
  }

  if (cachedMajorRoads.length === 0) {
    console.log('Using mock roads');
    cachedMajorRoads = [
      { type: 'Feature', geometry: { type: 'LineString', coordinates: [[-73.9580, 40.7350], [-73.9580, 40.7550]] }, properties: { name: 'Vernon Boulevard', highway: 'primary' } },
      { type: 'Feature', geometry: { type: 'LineString', coordinates: [[-73.9450, 40.7350], [-73.9450, 40.7550]] }, properties: { name: 'Jackson Avenue', highway: 'primary' } },
    ];
  }

  // Flood zones (waterfront areas) - still simulated as NYC Open Data for this is complex
  cachedFloodZones = [
    {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-73.9600, 40.7350],
          [-73.9600, 40.7450],
          [-73.9550, 40.7450],
          [-73.9550, 40.7350],
          [-73.9600, 40.7350],
        ]]
      },
      properties: { zone: 'AE', risk: 'high' }
    },
    {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-73.9600, 40.7450],
          [-73.9600, 40.7550],
          [-73.9530, 40.7550],
          [-73.9530, 40.7450],
          [-73.9600, 40.7450],
        ]]
      },
      properties: { zone: 'VE', risk: 'high' }
    },
  ];

  // Street trees (simulated - could fetch from NYC Open Data tree census)
  const treePositions: [number, number][] = [];
  for (let i = 0; i < 200; i++) {
    const lng = -73.96 + Math.random() * 0.035;
    const lat = 40.735 + Math.random() * 0.02;
    treePositions.push([lng, lat]);
  }
  cachedTrees = treePositions.map((coords, i) => ({
    type: 'Feature' as const,
    geometry: { type: 'Point', coordinates: coords },
    properties: { species: 'Various', id: i }
  }));

  // Noise complaints (simulated - could fetch from 311 API)
  const noisePositions: [number, number][] = [];
  for (let i = 0; i < 50; i++) {
    const lng = -73.948 + (Math.random() - 0.5) * 0.008;
    const lat = 40.745 + (Math.random() - 0.5) * 0.01;
    noisePositions.push([lng, lat]);
  }
  for (let i = 0; i < 30; i++) {
    const lng = -73.96 + Math.random() * 0.035;
    const lat = 40.735 + Math.random() * 0.02;
    noisePositions.push([lng, lat]);
  }
  cachedNoiseComplaints = noisePositions.map((coords, i) => ({
    type: 'Feature' as const,
    geometry: { type: 'Point', coordinates: coords },
    properties: { complaint_type: 'Noise - Residential', date: '2024-01-15', is_night: Math.random() > 0.6, id: i }
  }));

  // Construction permits (simulated - could fetch from DOB API)
  const constructionPositions: [number, number][] = [];
  for (let i = 0; i < 25; i++) {
    const lng = -73.945 + (Math.random() - 0.5) * 0.01;
    const lat = 40.747 + (Math.random() - 0.5) * 0.008;
    constructionPositions.push([lng, lat]);
  }
  for (let i = 0; i < 15; i++) {
    const lng = -73.958 + (Math.random() - 0.5) * 0.006;
    const lat = 40.742 + (Math.random() - 0.5) * 0.012;
    constructionPositions.push([lng, lat]);
  }
  cachedConstructionPermits = constructionPositions.map((coords, i) => ({
    type: 'Feature' as const,
    geometry: { type: 'Point', coordinates: coords },
    properties: { permit_type: Math.random() > 0.8 ? 'New Building' : 'Alteration', date: '2024-01-10', id: i }
  }));
  
  console.log('Data initialization complete');
}

// Initialize on module load
initializeCachedData();

// Distance calculation helper (Haversine formula)
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Point to line distance (simplified)
function pointToLineDistance(point: [number, number], line: [number, number][]): number {
  let minDist = Infinity;
  for (const linePoint of line) {
    const dist = haversineDistance(point[1], point[0], linePoint[1], linePoint[0]);
    minDist = Math.min(minDist, dist);
  }
  return minDist;
}

// Check if point is inside polygon
function pointInPolygon(point: [number, number], polygon: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0], yi = polygon[i][1];
    const xj = polygon[j][0], yj = polygon[j][1];
    if ((yi > point[1]) !== (yj > point[1]) &&
        point[0] < (xj - xi) * (point[1] - yi) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// Count points within radius
function countPointsWithinRadius(center: [number, number], points: GeoFeature[], radiusMeters: number): number {
  return points.filter(p => {
    const coords = p.geometry.coordinates as [number, number];
    return haversineDistance(center[1], center[0], coords[1], coords[0]) <= radiusMeters;
  }).length;
}

// Find nearest point distance
function nearestPointDistance(center: [number, number], points: GeoFeature[]): number {
  if (points.length === 0) return Infinity;
  return Math.min(...points.map(p => {
    const coords = p.geometry.coordinates as [number, number];
    return haversineDistance(center[1], center[0], coords[1], coords[0]);
  }));
}

// Find nearest line distance
function nearestLineDistance(center: [number, number], lines: GeoFeature[]): number {
  if (lines.length === 0) return Infinity;
  return Math.min(...lines.map(l => pointToLineDistance(center, l.geometry.coordinates)));
}

// Check if point intersects any flood zone
function intersectsFloodZone(point: [number, number]): boolean {
  for (const zone of cachedFloodZones) {
    const polygon = zone.geometry.coordinates[0] as [number, number][];
    if (pointInPolygon(point, polygon)) {
      return true;
    }
  }
  return false;
}

// Compute metrics for a single cell
function computeCellMetrics(centroid: [number, number], conditions: ConditionConfig[]): Record<string, number> {
  const metrics: Record<string, number> = {};

  for (const condition of conditions) {
    if (!condition.enabled) continue;

    const params = condition.parameters || {};

    switch (condition.type) {
      case 'transit': {
        const dist = nearestPointDistance(centroid, cachedSubwayStops);
        metrics.transit = dist;
        break;
      }
      case 'grocery': {
        const dist = nearestPointDistance(centroid, cachedGroceryStores);
        const count = countPointsWithinRadius(centroid, cachedGroceryStores, params.countRadius || 400);
        metrics.grocery = dist;
        metrics.groceryCount = count;
        break;
      }
      case 'noise': {
        const railDist = nearestLineDistance(centroid, cachedRailLines);
        const roadDist = nearestLineDistance(centroid, cachedMajorRoads);
        const complaintCount = countPointsWithinRadius(centroid, cachedNoiseComplaints, 200);
        const nightComplaints = cachedNoiseComplaints.filter(c => {
          const coords = c.geometry.coordinates as [number, number];
          return haversineDistance(centroid[1], centroid[0], coords[1], coords[0]) <= 200 && c.properties.is_night;
        }).length;
        metrics.noiseRailDist = railDist;
        metrics.noiseRoadDist = roadDist;
        metrics.noiseComplaints = complaintCount;
        metrics.noiseNightComplaints = nightComplaints;
        break;
      }
      case 'construction': {
        const radius = params.radius || 300;
        const count = countPointsWithinRadius(centroid, cachedConstructionPermits, radius);
        const newBuildings = cachedConstructionPermits.filter(p => {
          const coords = p.geometry.coordinates as [number, number];
          return haversineDistance(centroid[1], centroid[0], coords[1], coords[0]) <= radius && 
                 p.properties.permit_type === 'New Building';
        }).length;
        metrics.construction = count;
        metrics.constructionNewBuildings = newBuildings;
        break;
      }
      case 'flood': {
        const inFloodZone = intersectsFloodZone(centroid);
        metrics.flood = inFloodZone ? 1 : 0;
        break;
      }
      case 'greenness': {
        const treeRadius = params.treeRadius || 200;
        const treeCount = countPointsWithinRadius(centroid, cachedTrees, treeRadius);
        metrics.greenness = treeCount;
        break;
      }
    }
  }

  return metrics;
}

// Normalize metric to [0, 1] score
function normalizeMetric(type: string, value: number, params: Record<string, number>): number {
  switch (type) {
    case 'transit': {
      const maxDist = params.maxDistance || 800;
      const hardCutoff = params.hardCutoff || 1500;
      if (value >= hardCutoff) return 0;
      if (value <= maxDist * 0.3) return 1;
      return 1 - Math.pow((value - maxDist * 0.3) / (hardCutoff - maxDist * 0.3), 0.7);
    }
    case 'grocery': {
      const maxDist = params.maxDistance || 500;
      if (value <= 100) return 1;
      if (value >= maxDist * 3) return 0;
      return 1 - Math.pow(value / (maxDist * 3), 0.8);
    }
    case 'noise': {
      // Lower is better (higher score for less noise exposure)
      return Math.min(1, value / 100);
    }
    case 'construction': {
      // Fewer permits is better
      const count = value;
      if (count === 0) return 1;
      if (count >= 20) return 0;
      return 1 - count / 20;
    }
    case 'flood': {
      // Not in flood zone is better
      return value === 0 ? 1 : 0;
    }
    case 'greenness': {
      // More trees is better
      const count = value;
      if (count >= 30) return 1;
      return count / 30;
    }
    default:
      return 0.5;
  }
}

// Compute normalized scores from metrics
function computeScores(metrics: Record<string, number>, conditions: ConditionConfig[]): Record<string, number> {
  const scores: Record<string, number> = {};

  for (const condition of conditions) {
    if (!condition.enabled) continue;

    const params = condition.parameters || {};

    switch (condition.type) {
      case 'transit':
        scores.transit = normalizeMetric('transit', metrics.transit || Infinity, params);
        break;
      case 'grocery':
        scores.grocery = normalizeMetric('grocery', metrics.grocery || Infinity, params);
        break;
      case 'noise': {
        const railScore = Math.min(1, (metrics.noiseRailDist || 0) / 500);
        const roadScore = Math.min(1, (metrics.noiseRoadDist || 0) / 200);
        const complaintScore = normalizeMetric('noise', Math.max(0, 10 - (metrics.noiseComplaints || 0)), params);
        const nightMultiplier = params.nightMultiplier || 1.5;
        const nightPenalty = (metrics.noiseNightComplaints || 0) * nightMultiplier * 0.05;
        
        const railWeight = params.railWeight || 3;
        const roadWeight = params.roadWeight || 2;
        const complaintsWeight = params.complaintsWeight || 5;
        const totalWeight = railWeight + roadWeight + complaintsWeight;
        
        scores.noise = Math.max(0, (railScore * railWeight + roadScore * roadWeight + complaintScore * complaintsWeight) / totalWeight - nightPenalty);
        break;
      }
      case 'construction': {
        const demolitionWeight = params.demolitionWeight || 2;
        const baseScore = normalizeMetric('construction', metrics.construction || 0, params);
        const demoPenalty = (metrics.constructionNewBuildings || 0) * demolitionWeight * 0.03;
        scores.construction = Math.max(0, baseScore - demoPenalty);
        break;
      }
      case 'flood':
        scores.flood = normalizeMetric('flood', metrics.flood || 0, params);
        break;
      case 'greenness':
        scores.greenness = normalizeMetric('greenness', metrics.greenness || 0, params);
        break;
    }
  }

  return scores;
}

// Compute final weighted score
function computeFinalScore(scores: Record<string, number>, conditions: ConditionConfig[]): number {
  let totalWeight = 0;
  let weightedSum = 0;

  for (const condition of conditions) {
    if (!condition.enabled || scores[condition.type] === undefined) continue;
    weightedSum += scores[condition.type] * condition.weight;
    totalWeight += condition.weight;
  }

  if (totalWeight === 0) return 50; // Default middle score
  return 100 * weightedSum / totalWeight;
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // GIS methods
  getBoundaries(): Promise<Boundary[]>;
  getBoundary(id: string): Promise<Boundary | undefined>;
  getDataLayers(boundaryId: string): Promise<{
    subwayStops: GeoFeature[];
    groceryStores: GeoFeature[];
    railLines: GeoFeature[];
    majorRoads: GeoFeature[];
    floodZones: GeoFeature[];
    trees: GeoFeature[];
    noiseComplaints: GeoFeature[];
    constructionPermits: GeoFeature[];
  }>;
  computeScores(boundaryId: string, resolution: number, conditions: ConditionConfig[]): Promise<HexCell[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getBoundaries(): Promise<Boundary[]> {
    return boundaries;
  }

  async getBoundary(id: string): Promise<Boundary | undefined> {
    return boundaries.find(b => b.id === id);
  }

  async getDataLayers(boundaryId: string): Promise<{
    subwayStops: GeoFeature[];
    groceryStores: GeoFeature[];
    railLines: GeoFeature[];
    majorRoads: GeoFeature[];
    floodZones: GeoFeature[];
    trees: GeoFeature[];
    noiseComplaints: GeoFeature[];
    constructionPermits: GeoFeature[];
  }> {
    // Return all cached data (in production, would filter by boundary)
    return {
      subwayStops: cachedSubwayStops,
      groceryStores: cachedGroceryStores,
      railLines: cachedRailLines,
      majorRoads: cachedMajorRoads,
      floodZones: cachedFloodZones,
      trees: cachedTrees,
      noiseComplaints: cachedNoiseComplaints,
      constructionPermits: cachedConstructionPermits,
    };
  }

  async computeScores(boundaryId: string, resolution: number, conditions: ConditionConfig[]): Promise<HexCell[]> {
    const boundary = await this.getBoundary(boundaryId);
    if (!boundary) {
      throw new Error(`Boundary not found: ${boundaryId}`);
    }

    // Get H3 hexagons covering the boundary
    const polygon = boundary.geometry.coordinates[0] as [number, number][];
    
    // Convert to h3 format (lat, lng instead of lng, lat)
    const h3Polygon = polygon.map(([lng, lat]) => [lat, lng] as [number, number]);
    
    // Get all hexagons in the polygon
    const hexagons = h3.polygonToCells(h3Polygon, resolution);
    
    // Compute scores for each hexagon
    const cells: HexCell[] = hexagons.map(h3Index => {
      const [lat, lng] = h3.cellToLatLng(h3Index);
      const centroid: [number, number] = [lng, lat];
      
      const metrics = computeCellMetrics(centroid, conditions);
      const scores = computeScores(metrics, conditions);
      const finalScore = computeFinalScore(scores, conditions);

      return {
        h3Index,
        centroid,
        metrics,
        scores,
        finalScore,
      };
    });

    return cells;
  }
}

export const storage = new MemStorage();
