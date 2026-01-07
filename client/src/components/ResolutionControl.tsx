import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Grid3X3 } from 'lucide-react';

interface ResolutionControlProps {
  value: number;
  onChange: (value: number) => void;
}

const resolutionDescriptions: Record<number, string> = {
  7: '~5.16 km\u00B2',
  8: '~0.74 km\u00B2',
  9: '~0.11 km\u00B2',
  10: '~0.015 km\u00B2',
  11: '~0.002 km\u00B2',
  12: '~0.0003 km\u00B2',
};

export function ResolutionControl({ value, onChange }: ResolutionControlProps) {
  return (
    <div className="px-4 py-3 border-b border-border">
      <div className="flex items-center gap-2 mb-2">
        <Grid3X3 className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Grid Resolution
        </span>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm">H3 Resolution</Label>
          <span className="text-sm font-mono text-foreground">
            {value} <span className="text-muted-foreground text-xs">({resolutionDescriptions[value]})</span>
          </span>
        </div>
        <Slider
          value={[value]}
          onValueChange={([v]) => onChange(v)}
          min={7}
          max={12}
          step={1}
          className="w-full"
          data-testid="slider-resolution"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Coarse</span>
          <span>Fine</span>
        </div>
      </div>
    </div>
  );
}
