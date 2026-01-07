import { z } from "zod";

// Condition types for the suitability scoring
export const conditionTypes = [
  'transit',
  'grocery', 
  'noise',
  'construction',
  'flood',
  'greenness'
] as const;

export type ConditionType = typeof conditionTypes[number];

// Individual condition configuration
export const conditionConfigSchema = z.object({
  type: z.enum(conditionTypes),
  enabled: z.boolean(),
  weight: z.number().min(0).max(10),
  parameters: z.record(z.number()).optional(),
});

export type ConditionConfig = z.infer<typeof conditionConfigSchema>;

// Preset configurations
export const presetSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  conditions: z.array(conditionConfigSchema),
});

export type Preset = z.infer<typeof presetSchema>;

// Boundary polygon
export const boundarySchema = z.object({
  id: z.string(),
  name: z.string(),
  geometry: z.any(), // GeoJSON Polygon
});

export type Boundary = z.infer<typeof boundarySchema>;

// Hex cell with computed scores
export const hexCellSchema = z.object({
  h3Index: z.string(),
  centroid: z.tuple([z.number(), z.number()]), // [lng, lat]
  metrics: z.record(z.number()), // raw metric values
  scores: z.record(z.number()), // normalized scores per condition [0,1]
  finalScore: z.number(), // combined score [0,100]
});

export type HexCell = z.infer<typeof hexCellSchema>;

// Scoring request
export const computeScoreRequestSchema = z.object({
  boundaryId: z.string(),
  resolution: z.number().min(7).max(12).default(9),
  conditions: z.array(conditionConfigSchema),
});

export type ComputeScoreRequest = z.infer<typeof computeScoreRequestSchema>;

// Scoring response
export const computeScoreResponseSchema = z.object({
  cells: z.array(hexCellSchema),
  boundary: boundarySchema,
  computedAt: z.string(),
});

export type ComputeScoreResponse = z.infer<typeof computeScoreResponseSchema>;

// Data layer types
export const dataLayerTypes = [
  'subway_stops',
  'grocery_stores',
  'rail_lines',
  'major_roads',
  'flood_zones',
  'trees',
  'noise_complaints',
  'construction_permits'
] as const;

export type DataLayerType = typeof dataLayerTypes[number];

// GeoJSON feature for data layers
export const geoFeatureSchema = z.object({
  type: z.literal('Feature'),
  geometry: z.any(),
  properties: z.record(z.any()),
});

export type GeoFeature = z.infer<typeof geoFeatureSchema>;

// Data layer response
export const dataLayerResponseSchema = z.object({
  type: z.literal('FeatureCollection'),
  features: z.array(geoFeatureSchema),
  layerType: z.enum(dataLayerTypes),
});

export type DataLayerResponse = z.infer<typeof dataLayerResponseSchema>;

// Default condition configurations
export const defaultConditions: ConditionConfig[] = [
  { type: 'transit', enabled: true, weight: 8, parameters: { maxDistance: 800, hardCutoff: 1500 } },
  { type: 'grocery', enabled: true, weight: 6, parameters: { maxDistance: 500, countRadius: 400 } },
  { type: 'noise', enabled: true, weight: 7, parameters: { railWeight: 3, roadWeight: 2, complaintsWeight: 5, nightMultiplier: 1.5 } },
  { type: 'construction', enabled: true, weight: 5, parameters: { radius: 300, demolitionWeight: 2 } },
  { type: 'flood', enabled: true, weight: 9, parameters: { highRiskPenalty: 1, bufferDistance: 50 } },
  { type: 'greenness', enabled: true, weight: 4, parameters: { treeRadius: 200, parkMaxDistance: 500 } },
];

// Presets
export const presets: Preset[] = [
  {
    id: 'quiet',
    name: 'Quiet Living',
    description: 'Prioritizes low noise and minimal construction',
    conditions: [
      { type: 'transit', enabled: true, weight: 5, parameters: { maxDistance: 1000, hardCutoff: 2000 } },
      { type: 'grocery', enabled: true, weight: 5, parameters: { maxDistance: 600, countRadius: 400 } },
      { type: 'noise', enabled: true, weight: 10, parameters: { railWeight: 5, roadWeight: 4, complaintsWeight: 6, nightMultiplier: 2 } },
      { type: 'construction', enabled: true, weight: 9, parameters: { radius: 400, demolitionWeight: 3 } },
      { type: 'flood', enabled: true, weight: 7, parameters: { highRiskPenalty: 1, bufferDistance: 50 } },
      { type: 'greenness', enabled: true, weight: 6, parameters: { treeRadius: 250, parkMaxDistance: 400 } },
    ]
  },
  {
    id: 'commute',
    name: 'Commute First',
    description: 'Optimizes for transit access and convenience',
    conditions: [
      { type: 'transit', enabled: true, weight: 10, parameters: { maxDistance: 400, hardCutoff: 800 } },
      { type: 'grocery', enabled: true, weight: 8, parameters: { maxDistance: 400, countRadius: 300 } },
      { type: 'noise', enabled: true, weight: 3, parameters: { railWeight: 1, roadWeight: 1, complaintsWeight: 3, nightMultiplier: 1 } },
      { type: 'construction', enabled: true, weight: 3, parameters: { radius: 200, demolitionWeight: 1 } },
      { type: 'flood', enabled: true, weight: 8, parameters: { highRiskPenalty: 1, bufferDistance: 50 } },
      { type: 'greenness', enabled: true, weight: 3, parameters: { treeRadius: 150, parkMaxDistance: 600 } },
    ]
  },
  {
    id: 'balanced',
    name: 'Balanced',
    description: 'Equal weight to all factors',
    conditions: defaultConditions
  }
];

// Keep existing user schema for compatibility
import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
