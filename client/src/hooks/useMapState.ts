import { useState, useCallback } from 'react';
import type { ConditionConfig, HexCell, Preset } from '@shared/schema';
import { defaultConditions, presets } from '@shared/schema';

export interface LayerVisibility {
  heatmap: boolean;
  hexOverlay: boolean;
  subwayStops: boolean;
  groceryStores: boolean;
  railLines: boolean;
  majorRoads: boolean;
  floodZones: boolean;
  trees: boolean;
  noiseComplaints: boolean;
  constructionPermits: boolean;
}

export interface MapState {
  conditions: ConditionConfig[];
  resolution: number;
  selectedBoundaryId: string;
  layerVisibility: LayerVisibility;
  hoveredCell: HexCell | null;
  selectedCell: HexCell | null;
  autoUpdate: boolean;
  isComputing: boolean;
}

const defaultLayerVisibility: LayerVisibility = {
  heatmap: true,
  hexOverlay: true,
  subwayStops: false,
  groceryStores: false,
  railLines: false,
  majorRoads: false,
  floodZones: false,
  trees: false,
  noiseComplaints: false,
  constructionPermits: false,
};

export function useMapState() {
  const [conditions, setConditions] = useState<ConditionConfig[]>(defaultConditions);
  const [resolution, setResolution] = useState(9);
  const [selectedBoundaryId, setSelectedBoundaryId] = useState('lic');
  const [layerVisibility, setLayerVisibility] = useState<LayerVisibility>(defaultLayerVisibility);
  const [hoveredCell, setHoveredCell] = useState<HexCell | null>(null);
  const [selectedCell, setSelectedCell] = useState<HexCell | null>(null);
  const [autoUpdate, setAutoUpdate] = useState(false);
  const [isComputing, setIsComputing] = useState(false);

  const updateCondition = useCallback((type: string, updates: Partial<ConditionConfig>) => {
    setConditions(prev => 
      prev.map(c => c.type === type ? { ...c, ...updates } : c)
    );
  }, []);

  const updateConditionParameter = useCallback((type: string, key: string, value: number) => {
    setConditions(prev =>
      prev.map(c => 
        c.type === type 
          ? { ...c, parameters: { ...c.parameters, [key]: value } }
          : c
      )
    );
  }, []);

  const applyPreset = useCallback((presetId: string) => {
    const preset = presets.find(p => p.id === presetId);
    if (preset) {
      setConditions(preset.conditions);
    }
  }, []);

  const toggleLayer = useCallback((layer: keyof LayerVisibility) => {
    setLayerVisibility(prev => ({ ...prev, [layer]: !prev[layer] }));
  }, []);

  return {
    // State
    conditions,
    resolution,
    selectedBoundaryId,
    layerVisibility,
    hoveredCell,
    selectedCell,
    autoUpdate,
    isComputing,

    // Actions
    setConditions,
    setResolution,
    setSelectedBoundaryId,
    setLayerVisibility,
    setHoveredCell,
    setSelectedCell,
    setAutoUpdate,
    setIsComputing,
    updateCondition,
    updateConditionParameter,
    applyPreset,
    toggleLayer,
  };
}

export type UseMapStateReturn = ReturnType<typeof useMapState>;
