import { useEffect, useRef, useState, useCallback } from 'react';
import type { HexCell, GeoFeature } from '@shared/schema';
import type { LayerVisibility } from '@/hooks/useMapState';
import { LayerControls } from './LayerControls';
import { HexTooltip } from './HexTooltip';
import { LIC_CENTER, LIC_ZOOM, getScoreColor, LAYER_COLORS, mapStyle, darkMapStyle } from '@/lib/mapStyles';
import { AlertCircle, Map } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface MapViewProps {
  cells: HexCell[];
  layerVisibility: LayerVisibility;
  onToggleLayer: (layer: keyof LayerVisibility) => void;
  onHoverCell: (cell: HexCell | null) => void;
  onClickCell: (cell: HexCell | null) => void;
  hoveredCell: HexCell | null;
  selectedCell: HexCell | null;
  dataLayers?: {
    subwayStops?: GeoFeature[];
    groceryStores?: GeoFeature[];
    railLines?: GeoFeature[];
    majorRoads?: GeoFeature[];
    floodZones?: GeoFeature[];
    trees?: GeoFeature[];
    noiseComplaints?: GeoFeature[];
    constructionPermits?: GeoFeature[];
  };
  isDarkMode?: boolean;
}

export function MapView({
  cells,
  layerVisibility,
  onToggleLayer,
  onHoverCell,
  onClickCell,
  hoveredCell,
  selectedCell,
  dataLayers = {},
  isDarkMode = false,
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const deckRef = useRef<any>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [mapError, setMapError] = useState<string | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  // Check WebGL support
  const checkWebGLSupport = useCallback(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return !!gl;
    } catch {
      return false;
    }
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Check WebGL support first
    if (!checkWebGLSupport()) {
      setMapError('WebGL is not supported in this browser. Please use a modern browser with WebGL enabled.');
      return;
    }

    const initMap = async () => {
      try {
        const maplibregl = await import('maplibre-gl');
        await import('maplibre-gl/dist/maplibre-gl.css');
        const { Deck } = await import('@deck.gl/core');
        const { H3HexagonLayer } = await import('@deck.gl/geo-layers');
        const { ScatterplotLayer, PathLayer, PolygonLayer } = await import('@deck.gl/layers');

        const map = new maplibregl.default.Map({
          container: mapContainerRef.current!,
          style: isDarkMode ? darkMapStyle : mapStyle,
          center: LIC_CENTER,
          zoom: LIC_ZOOM,
          pitch: 0,
          bearing: 0,
        });

        map.addControl(new maplibregl.default.NavigationControl(), 'bottom-right');
        map.addControl(new maplibregl.default.ScaleControl(), 'bottom-left');

        mapRef.current = map;

        // Initialize deck.gl
        const deck = new Deck({
          parent: mapContainerRef.current,
          initialViewState: {
            longitude: LIC_CENTER[0],
            latitude: LIC_CENTER[1],
            zoom: LIC_ZOOM,
            pitch: 0,
            bearing: 0,
          },
          controller: false,
          layers: [],
          style: { position: 'absolute', top: '0', left: '0', pointerEvents: 'none' },
        });

        deckRef.current = deck;

        // Sync deck.gl with map movement
        map.on('move', () => {
          const center = map.getCenter();
          const zoom = map.getZoom();
          const pitch = map.getPitch();
          const bearing = map.getBearing();

          deck.setProps({
            initialViewState: {
              longitude: center.lng,
              latitude: center.lat,
              zoom,
              pitch,
              bearing,
            },
          });
        });

        map.on('load', () => {
          setIsMapReady(true);
        });

      } catch (error) {
        console.error('Failed to initialize map:', error);
        setMapError('Failed to initialize the map. Please try refreshing the page.');
      }
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      if (deckRef.current) {
        deckRef.current.finalize();
        deckRef.current = null;
      }
    };
  }, [checkWebGLSupport]);

  // Update map style when dark mode changes
  useEffect(() => {
    if (mapRef.current && isMapReady) {
      mapRef.current.setStyle(isDarkMode ? darkMapStyle : mapStyle);
    }
  }, [isDarkMode, isMapReady]);

  // Handle mouse move for tooltip positioning
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMousePosition({ x: e.clientX, y: e.clientY });
  }, []);

  // Update deck.gl layers
  useEffect(() => {
    if (!deckRef.current || !isMapReady) return;

    const updateLayers = async () => {
      const { H3HexagonLayer } = await import('@deck.gl/geo-layers');
      const { ScatterplotLayer, PathLayer, PolygonLayer } = await import('@deck.gl/layers');

      const layers: any[] = [];

      // Hex overlay layer (if visible)
      if (layerVisibility.hexOverlay && cells.length > 0) {
        layers.push(
          new H3HexagonLayer({
            id: 'hex-outline',
            data: cells,
            pickable: true,
            wireframe: true,
            filled: false,
            stroked: true,
            getHexagon: (d: HexCell) => d.h3Index,
            getLineColor: [100, 100, 100, 100],
            getLineWidth: 1,
            lineWidthUnits: 'pixels' as const,
            onHover: (info: any) => onHoverCell(info.object ?? null),
            onClick: (info: any) => onClickCell(info.object ?? null),
          })
        );
      }

      // Heatmap layer
      if (layerVisibility.heatmap && cells.length > 0) {
        layers.push(
          new H3HexagonLayer({
            id: 'hex-heatmap',
            data: cells,
            pickable: true,
            filled: true,
            stroked: false,
            extruded: false,
            getHexagon: (d: HexCell) => d.h3Index,
            getFillColor: (d: HexCell) => getScoreColor(d.finalScore),
            opacity: 0.6,
            onHover: (info: any) => onHoverCell(info.object ?? null),
            onClick: (info: any) => onClickCell(info.object ?? null),
          })
        );
      }

      // Subway stops
      if (layerVisibility.subwayStops && dataLayers.subwayStops) {
        layers.push(
          new ScatterplotLayer({
            id: 'subway-stops',
            data: dataLayers.subwayStops,
            pickable: true,
            opacity: 0.9,
            stroked: true,
            filled: true,
            radiusScale: 6,
            radiusMinPixels: 4,
            radiusMaxPixels: 15,
            lineWidthMinPixels: 2,
            getPosition: (d: GeoFeature) => d.geometry.coordinates,
            getRadius: 30,
            getFillColor: LAYER_COLORS.subway_stops,
            getLineColor: [255, 255, 255, 200],
          })
        );
      }

      // Grocery stores
      if (layerVisibility.groceryStores && dataLayers.groceryStores) {
        layers.push(
          new ScatterplotLayer({
            id: 'grocery-stores',
            data: dataLayers.groceryStores,
            pickable: true,
            opacity: 0.9,
            stroked: true,
            filled: true,
            radiusMinPixels: 3,
            radiusMaxPixels: 10,
            lineWidthMinPixels: 1,
            getPosition: (d: GeoFeature) => d.geometry.coordinates,
            getRadius: 20,
            getFillColor: LAYER_COLORS.grocery_stores,
            getLineColor: [255, 255, 255, 200],
          })
        );
      }

      // Rail lines (filter to above-ground only - exclude tunnels)
      if (layerVisibility.railLines && dataLayers.railLines) {
        const aboveGroundRails = dataLayers.railLines.filter(
          (rail: GeoFeature) => rail.properties?.tunnel !== 'yes'
        );
        layers.push(
          new PathLayer({
            id: 'rail-lines',
            data: aboveGroundRails,
            pickable: false,
            widthScale: 20,
            widthMinPixels: 2,
            getPath: (d: GeoFeature) => d.geometry.coordinates,
            getColor: LAYER_COLORS.rail_lines,
            getWidth: 2,
          })
        );
      }

      // Major roads
      if (layerVisibility.majorRoads && dataLayers.majorRoads) {
        layers.push(
          new PathLayer({
            id: 'major-roads',
            data: dataLayers.majorRoads,
            pickable: false,
            widthScale: 20,
            widthMinPixels: 2,
            getPath: (d: GeoFeature) => d.geometry.coordinates,
            getColor: LAYER_COLORS.major_roads,
            getWidth: 1.5,
          })
        );
      }

      // Flood zones
      if (layerVisibility.floodZones && dataLayers.floodZones) {
        layers.push(
          new PolygonLayer({
            id: 'flood-zones',
            data: dataLayers.floodZones,
            pickable: true,
            stroked: true,
            filled: true,
            wireframe: false,
            lineWidthMinPixels: 1,
            getPolygon: (d: GeoFeature) => d.geometry.coordinates,
            getFillColor: LAYER_COLORS.flood_zones,
            getLineColor: [33, 150, 243, 255],
            getLineWidth: 1,
          })
        );
      }

      // Trees (as small dots)
      if (layerVisibility.trees && dataLayers.trees) {
        layers.push(
          new ScatterplotLayer({
            id: 'trees',
            data: dataLayers.trees,
            pickable: false,
            opacity: 0.5,
            stroked: false,
            filled: true,
            radiusMinPixels: 2,
            radiusMaxPixels: 4,
            getPosition: (d: GeoFeature) => d.geometry.coordinates,
            getRadius: 5,
            getFillColor: LAYER_COLORS.trees,
          })
        );
      }

      // Noise complaints
      if (layerVisibility.noiseComplaints && dataLayers.noiseComplaints) {
        layers.push(
          new ScatterplotLayer({
            id: 'noise-complaints',
            data: dataLayers.noiseComplaints,
            pickable: true,
            opacity: 0.6,
            stroked: false,
            filled: true,
            radiusMinPixels: 3,
            radiusMaxPixels: 8,
            getPosition: (d: GeoFeature) => d.geometry.coordinates,
            getRadius: 15,
            getFillColor: LAYER_COLORS.noise_complaints,
          })
        );
      }

      // Construction permits
      if (layerVisibility.constructionPermits && dataLayers.constructionPermits) {
        layers.push(
          new ScatterplotLayer({
            id: 'construction-permits',
            data: dataLayers.constructionPermits,
            pickable: true,
            opacity: 0.7,
            stroked: true,
            filled: true,
            radiusMinPixels: 4,
            radiusMaxPixels: 12,
            lineWidthMinPixels: 1,
            getPosition: (d: GeoFeature) => d.geometry.coordinates,
            getRadius: 25,
            getFillColor: LAYER_COLORS.construction_permits,
            getLineColor: [255, 255, 255, 200],
          })
        );
      }

      deckRef.current.setProps({ layers });
    };

    updateLayers();
  }, [cells, layerVisibility, dataLayers, onHoverCell, onClickCell, isMapReady]);

  // Show error state
  if (mapError) {
    return (
      <div 
        className="relative flex-1 w-full h-full min-h-[300px] flex items-center justify-center bg-muted/50" 
        data-testid="map-container"
      >
        <Card className="max-w-md mx-4 p-6 text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Map Unavailable</h3>
          <p className="text-sm text-muted-foreground mb-4">{mapError}</p>
          <p className="text-xs text-muted-foreground">
            The suitability analysis requires WebGL for map rendering.
          </p>
        </Card>
        
        <LayerControls 
          visibility={layerVisibility} 
          onToggle={onToggleLayer} 
        />
      </div>
    );
  }

  return (
    <div 
      className="relative flex-1 w-full h-full min-h-[300px]" 
      onMouseMove={handleMouseMove}
      data-testid="map-container"
    >
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
      
      <LayerControls 
        visibility={layerVisibility} 
        onToggle={onToggleLayer} 
      />

      {hoveredCell && (
        <HexTooltip cell={hoveredCell} position={mousePosition} />
      )}

      {!isMapReady && !mapError && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm">
          <div className="flex items-center gap-3 bg-background rounded-lg px-6 py-4 shadow-lg">
            <Map className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-sm font-medium">Loading map...</span>
          </div>
        </div>
      )}

      {isMapReady && cells.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-background/80 backdrop-blur-md rounded-lg px-6 py-4 text-center">
            <p className="text-sm text-muted-foreground">
              Click "Compute Scores" to generate the suitability heatmap
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
