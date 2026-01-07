import { useState } from 'react';
import { Eye, Layers, X } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import type { LayerVisibility } from '@/hooks/useMapState';

interface LayerControlsProps {
  visibility: LayerVisibility;
  onToggle: (layer: keyof LayerVisibility) => void;
}

const layerGroups = [
  {
    title: 'Overlays',
    layers: [
      { key: 'heatmap' as const, label: 'Heatmap' },
      { key: 'hexOverlay' as const, label: 'Hex Grid' },
    ]
  },
  {
    title: 'Transit',
    layers: [
      { key: 'subwayStops' as const, label: 'Subway' },
      { key: 'railLines' as const, label: 'Rail' },
      { key: 'majorRoads' as const, label: 'Roads' },
    ]
  },
  {
    title: 'Amenities',
    layers: [
      { key: 'groceryStores' as const, label: 'Grocery' },
      { key: 'trees' as const, label: 'Trees' },
    ]
  },
  {
    title: 'Risks',
    layers: [
      { key: 'floodZones' as const, label: 'Flood' },
      { key: 'noiseComplaints' as const, label: 'Noise' },
      { key: 'constructionPermits' as const, label: 'Construction' },
    ]
  }
];

export function LayerControls({ visibility, onToggle }: LayerControlsProps) {
  const isMobile = useIsMobile();
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  // On mobile, show a compact toggle button
  if (isMobile && !isExpanded) {
    return (
      <Button
        size="icon"
        variant="secondary"
        className="absolute top-4 right-4 shadow-lg z-10"
        onClick={() => setIsExpanded(true)}
        data-testid="layer-controls-toggle"
      >
        <Layers className="w-5 h-5" />
      </Button>
    );
  }

  return (
    <div 
      className={`absolute top-4 right-4 bg-background/90 backdrop-blur-md rounded-lg border border-border shadow-lg z-10 ${
        isMobile ? 'w-44 p-3' : 'w-52 p-4'
      }`}
      data-testid="layer-controls"
    >
      <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Layers</span>
        </div>
        {isMobile && (
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6"
            onClick={() => setIsExpanded(false)}
            data-testid="layer-controls-close"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className={`space-y-2 ${isMobile ? 'text-xs' : ''}`}>
        {layerGroups.map(group => (
          <div key={group.title}>
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
              {group.title}
            </span>
            <div className="mt-1 space-y-1">
              {group.layers.map(layer => (
                <div key={layer.key} className="flex items-center gap-2">
                  <Checkbox
                    id={`layer-${layer.key}`}
                    checked={visibility[layer.key]}
                    onCheckedChange={() => onToggle(layer.key)}
                    className={isMobile ? 'h-3.5 w-3.5' : ''}
                    data-testid={`layer-toggle-${layer.key}`}
                  />
                  <Label 
                    htmlFor={`layer-${layer.key}`}
                    className={`font-normal cursor-pointer ${isMobile ? 'text-xs' : 'text-sm'}`}
                  >
                    {layer.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
