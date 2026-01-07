import { presets } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Bookmark } from 'lucide-react';

interface PresetSelectorProps {
  onSelect: (presetId: string) => void;
}

export function PresetSelector({ onSelect }: PresetSelectorProps) {
  return (
    <div className="px-4 py-3 border-b border-border">
      <div className="flex items-center gap-2 mb-2">
        <Bookmark className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Presets
        </span>
      </div>
      <div className="flex gap-2">
        {presets.map(preset => (
          <Button
            key={preset.id}
            variant="outline"
            size="sm"
            onClick={() => onSelect(preset.id)}
            className="flex-1 text-xs"
            data-testid={`preset-${preset.id}`}
          >
            {preset.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
