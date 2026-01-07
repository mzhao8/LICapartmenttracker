import type { ConditionType } from "@shared/schema";
import { 
  Train, 
  ShoppingCart, 
  Volume2, 
  HardHat, 
  Droplets, 
  Trees 
} from "lucide-react";

export interface ConditionMeta {
  type: ConditionType;
  label: string;
  description: string;
  icon: typeof Train;
  parameters: ParameterMeta[];
}

export interface ParameterMeta {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultValue: number;
}

export const conditionMeta: Record<ConditionType, ConditionMeta> = {
  transit: {
    type: 'transit',
    label: 'Transit Access',
    description: 'Distance to nearest subway station',
    icon: Train,
    parameters: [
      { key: 'maxDistance', label: 'Ideal Max Distance', min: 100, max: 2000, step: 50, unit: 'm', defaultValue: 800 },
      { key: 'hardCutoff', label: 'Hard Cutoff', min: 500, max: 3000, step: 100, unit: 'm', defaultValue: 1500 },
    ]
  },
  grocery: {
    type: 'grocery',
    label: 'Grocery & Errands',
    description: 'Access to grocery stores and supermarkets',
    icon: ShoppingCart,
    parameters: [
      { key: 'maxDistance', label: 'Ideal Max Distance', min: 100, max: 1000, step: 25, unit: 'm', defaultValue: 500 },
      { key: 'countRadius', label: 'Count Radius', min: 100, max: 800, step: 50, unit: 'm', defaultValue: 400 },
    ]
  },
  noise: {
    type: 'noise',
    label: 'Noise Avoidance',
    description: 'Proximity to rail lines, roads, and 311 complaints',
    icon: Volume2,
    parameters: [
      { key: 'railWeight', label: 'Rail Weight', min: 0, max: 10, step: 1, unit: '', defaultValue: 3 },
      { key: 'roadWeight', label: 'Road Weight', min: 0, max: 10, step: 1, unit: '', defaultValue: 2 },
      { key: 'complaintsWeight', label: 'Complaints Weight', min: 0, max: 10, step: 1, unit: '', defaultValue: 5 },
      { key: 'nightMultiplier', label: 'Night Multiplier', min: 1, max: 3, step: 0.1, unit: 'x', defaultValue: 1.5 },
    ]
  },
  construction: {
    type: 'construction',
    label: 'Construction Activity',
    description: 'DOB permit density in the area',
    icon: HardHat,
    parameters: [
      { key: 'radius', label: 'Search Radius', min: 100, max: 600, step: 50, unit: 'm', defaultValue: 300 },
      { key: 'demolitionWeight', label: 'Demolition Weight', min: 1, max: 5, step: 0.5, unit: 'x', defaultValue: 2 },
    ]
  },
  flood: {
    type: 'flood',
    label: 'Flood Risk',
    description: 'Intersection with flood zone polygons',
    icon: Droplets,
    parameters: [
      { key: 'highRiskPenalty', label: 'High Risk Penalty', min: 0, max: 1, step: 0.1, unit: '', defaultValue: 1 },
      { key: 'bufferDistance', label: 'Buffer Distance', min: 0, max: 200, step: 10, unit: 'm', defaultValue: 50 },
    ]
  },
  greenness: {
    type: 'greenness',
    label: 'Greenness & Parks',
    description: 'Tree density and proximity to parks',
    icon: Trees,
    parameters: [
      { key: 'treeRadius', label: 'Tree Count Radius', min: 50, max: 500, step: 25, unit: 'm', defaultValue: 200 },
      { key: 'parkMaxDistance', label: 'Park Max Distance', min: 100, max: 1000, step: 50, unit: 'm', defaultValue: 500 },
    ]
  }
};
