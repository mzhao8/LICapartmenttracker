import { useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useMapState } from '@/hooks/useMapState';
import { useTheme } from '@/hooks/useTheme';
import { Sidebar } from '@/components/Sidebar';
import { MapView } from '@/components/MapView';
import { ThemeToggle } from '@/components/ThemeToggle';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { ComputeScoreResponse, GeoFeature } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/useDebounce';

export default function Home() {
  const { toast } = useToast();
  const { theme } = useTheme();
  const {
    conditions,
    resolution,
    selectedBoundaryId,
    layerVisibility,
    hoveredCell,
    selectedCell,
    autoUpdate,
    isComputing,
    setHoveredCell,
    setSelectedCell,
    setIsComputing,
    updateCondition,
    updateConditionParameter,
    applyPreset,
    setResolution,
    setAutoUpdate,
    toggleLayer,
  } = useMapState();

  // Debounce conditions for auto-update
  const debouncedConditions = useDebounce(conditions, 500);
  const debouncedResolution = useDebounce(resolution, 500);

  // Fetch data layers
  const { data: dataLayers } = useQuery<{
    subwayStops?: GeoFeature[];
    groceryStores?: GeoFeature[];
    railLines?: GeoFeature[];
    majorRoads?: GeoFeature[];
    floodZones?: GeoFeature[];
    trees?: GeoFeature[];
    noiseComplaints?: GeoFeature[];
    constructionPermits?: GeoFeature[];
  }>({
    queryKey: ['/api/layers', selectedBoundaryId],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Compute scores mutation
  const computeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/compute', {
        boundaryId: selectedBoundaryId,
        resolution,
        conditions,
      });
      const data = await response.json();
      return data as ComputeScoreResponse;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/scores', selectedBoundaryId, resolution], data);
      toast({
        title: 'Scores computed',
        description: `Generated ${data.cells.length} hexagon cells`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Computation failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    },
  });

  // Get cached scores
  const { data: scoreData } = useQuery<ComputeScoreResponse>({
    queryKey: ['/api/scores', selectedBoundaryId, resolution],
    enabled: false, // Only use cached data from mutation
    staleTime: Infinity,
  });

  const cells = scoreData?.cells ?? [];

  // Update computing state
  useEffect(() => {
    setIsComputing(computeMutation.isPending);
  }, [computeMutation.isPending, setIsComputing]);

  // Auto-update when conditions change
  useEffect(() => {
    if (autoUpdate && cells.length > 0) {
      computeMutation.mutate();
    }
  }, [debouncedConditions, debouncedResolution, autoUpdate]);

  const handleCompute = useCallback(() => {
    computeMutation.mutate();
  }, [computeMutation]);

  return (
    <div className="flex h-screen w-full" data-testid="home-page">
      <Sidebar
        conditions={conditions}
        resolution={resolution}
        autoUpdate={autoUpdate}
        isComputing={isComputing}
        cells={cells}
        onUpdateCondition={updateCondition}
        onUpdateParameter={updateConditionParameter}
        onApplyPreset={applyPreset}
        onResolutionChange={setResolution}
        onAutoUpdateChange={setAutoUpdate}
        onCompute={handleCompute}
      />
      
      <div className="flex-1 flex flex-col relative">
        <div className="absolute top-4 left-4 z-10">
          <ThemeToggle />
        </div>
        
        <MapView
          cells={cells}
          layerVisibility={layerVisibility}
          onToggleLayer={toggleLayer}
          onHoverCell={setHoveredCell}
          onClickCell={setSelectedCell}
          hoveredCell={hoveredCell}
          selectedCell={selectedCell}
          dataLayers={dataLayers}
          isDarkMode={theme === 'dark'}
        />
      </div>
    </div>
  );
}
