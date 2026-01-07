import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, RefreshCw, MapPin } from 'lucide-react';
import { ConditionCard } from './ConditionCard';
import { PresetSelector } from './PresetSelector';
import { ResolutionControl } from './ResolutionControl';
import { ExportControls } from './ExportControls';
import type { ConditionConfig, HexCell } from '@shared/schema';

interface SidebarProps {
  conditions: ConditionConfig[];
  resolution: number;
  autoUpdate: boolean;
  isComputing: boolean;
  cells: HexCell[];
  onUpdateCondition: (type: string, updates: Partial<ConditionConfig>) => void;
  onUpdateParameter: (type: string, key: string, value: number) => void;
  onApplyPreset: (presetId: string) => void;
  onResolutionChange: (resolution: number) => void;
  onAutoUpdateChange: (enabled: boolean) => void;
  onCompute: () => void;
  isMobile?: boolean;
}

export function Sidebar({
  conditions,
  resolution,
  autoUpdate,
  isComputing,
  cells,
  onUpdateCondition,
  onUpdateParameter,
  onApplyPreset,
  onResolutionChange,
  onAutoUpdateChange,
  onCompute,
  isMobile = false,
}: SidebarProps) {
  return (
    <div 
      className={`bg-sidebar flex flex-col h-full ${isMobile ? 'w-full' : 'w-80 border-r border-sidebar-border'}`}
      data-testid="sidebar"
    >
      <div className="h-16 px-4 flex items-center gap-3 border-b border-sidebar-border shrink-0">
        <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
          <MapPin className="w-4 h-4 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-semibold text-sm">LIC Apartment Hunter</h1>
          <p className="text-xs text-muted-foreground">Suitability Analysis</p>
        </div>
      </div>

      <PresetSelector onSelect={onApplyPreset} />
      
      <ResolutionControl 
        value={resolution} 
        onChange={onResolutionChange} 
      />

      <ScrollArea className="flex-1">
        <div className="py-2">
          <div className="px-4 pb-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Scoring Conditions
            </span>
          </div>
          {conditions.map(condition => (
            <ConditionCard
              key={condition.type}
              condition={condition}
              onToggle={(enabled) => onUpdateCondition(condition.type, { enabled })}
              onWeightChange={(weight) => onUpdateCondition(condition.type, { weight })}
              onParameterChange={(key, value) => onUpdateParameter(condition.type, key, value)}
            />
          ))}
        </div>
      </ScrollArea>

      <div className="px-4 py-4 border-t border-sidebar-border bg-sidebar shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Switch
              id="auto-update"
              checked={autoUpdate}
              onCheckedChange={onAutoUpdateChange}
              data-testid="toggle-auto-update"
            />
            <Label htmlFor="auto-update" className="text-sm cursor-pointer">
              Auto-update
            </Label>
          </div>
        </div>
        <Button 
          onClick={onCompute}
          disabled={isComputing}
          className="w-full"
          data-testid="button-compute"
        >
          {isComputing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Computing...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Compute Scores
            </>
          )}
        </Button>
        {cells.length > 0 && (
          <p className="text-xs text-muted-foreground text-center mt-2">
            {cells.length} hexagons computed
          </p>
        )}
      </div>

      <ExportControls cells={cells} isComputing={isComputing} />
    </div>
  );
}
