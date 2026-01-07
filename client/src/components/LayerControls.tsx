import { Eye } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { LayerVisibility } from '@/hooks/useMapState';

interface LayerControlsProps {
  visibility: LayerVisibility;
  onToggle: (layer: keyof LayerVisibility) => void;
}

const layerGroups = [
  {
    title: 'Overlays',
    layers: [
      { key: 'heatmap' as const, label: 'Suitability Heatmap' },
      { key: 'hexOverlay' as const, label: 'Hex Grid' },
    ]
  },
  {
    title: 'Transit',
    layers: [
      { key: 'subwayStops' as const, label: 'Subway Stops' },
      { key: 'railLines' as const, label: 'Rail Lines' },
      { key: 'majorRoads' as const, label: 'Major Roads' },
    ]
  },
  {
    title: 'Amenities',
    layers: [
      { key: 'groceryStores' as const, label: 'Grocery Stores' },
      { key: 'trees' as const, label: 'Street Trees' },
    ]
  },
  {
    title: 'Risk Factors',
    layers: [
      { key: 'floodZones' as const, label: 'Flood Zones' },
      { key: 'noiseComplaints' as const, label: 'Noise Complaints' },
      { key: 'constructionPermits' as const, label: 'Construction' },
    ]
  }
];

export function LayerControls({ visibility, onToggle }: LayerControlsProps) {
  return (
    <div 
      className="absolute top-4 right-4 w-56 bg-background/80 backdrop-blur-md rounded-lg border border-border p-4 shadow-lg z-10"
      data-testid="layer-controls"
    >
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
        <Eye className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">Map Layers</span>
      </div>

      <div className="space-y-4">
        {layerGroups.map(group => (
          <div key={group.title}>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {group.title}
            </span>
            <div className="mt-2 space-y-2">
              {group.layers.map(layer => (
                <div key={layer.key} className="flex items-center gap-2">
                  <Checkbox
                    id={`layer-${layer.key}`}
                    checked={visibility[layer.key]}
                    onCheckedChange={() => onToggle(layer.key)}
                    data-testid={`layer-toggle-${layer.key}`}
                  />
                  <Label 
                    htmlFor={`layer-${layer.key}`}
                    className="text-sm font-normal cursor-pointer"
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
