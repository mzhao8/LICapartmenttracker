import { useState } from 'react';
import type { ConditionConfig } from '@shared/schema';
import { conditionMeta } from '@/lib/conditionMeta';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface ConditionCardProps {
  condition: ConditionConfig;
  onToggle: (enabled: boolean) => void;
  onWeightChange: (weight: number) => void;
  onParameterChange: (key: string, value: number) => void;
}

export function ConditionCard({ 
  condition, 
  onToggle, 
  onWeightChange, 
  onParameterChange 
}: ConditionCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const meta = conditionMeta[condition.type];
  const Icon = meta.icon;

  return (
    <div 
      className={`border-b border-border py-4 px-4 transition-opacity ${
        !condition.enabled ? 'opacity-50' : ''
      }`}
      data-testid={`condition-card-${condition.type}`}
    >
      <div className="flex items-center gap-3">
        <Switch
          checked={condition.enabled}
          onCheckedChange={onToggle}
          data-testid={`toggle-${condition.type}`}
        />
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="font-medium text-sm truncate">{meta.label}</span>
        </div>
        <span className="text-sm font-mono text-muted-foreground w-6 text-right">
          {condition.weight}
        </span>
      </div>

      {condition.enabled && (
        <>
          <div className="mt-3 px-1">
            <div className="flex items-center justify-between mb-1">
              <Label className="text-xs text-muted-foreground">Weight</Label>
              <span className="text-xs text-muted-foreground">0-10</span>
            </div>
            <Slider
              value={[condition.weight]}
              onValueChange={([v]) => onWeightChange(v)}
              min={0}
              max={10}
              step={1}
              className="w-full"
              data-testid={`slider-weight-${condition.type}`}
            />
          </div>

          <Collapsible open={isOpen} onOpenChange={setIsOpen} className="mt-3">
            <CollapsibleTrigger className="flex items-center gap-1 text-xs text-muted-foreground hover-elevate active-elevate-2 rounded px-1 py-0.5 -ml-1">
              {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              Parameters
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-3">
              {meta.parameters.map(param => (
                <div key={param.key} className="px-1">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-xs text-muted-foreground">{param.label}</Label>
                    <span className="text-xs font-mono text-foreground">
                      {condition.parameters?.[param.key] ?? param.defaultValue}
                      {param.unit}
                    </span>
                  </div>
                  <Slider
                    value={[condition.parameters?.[param.key] ?? param.defaultValue]}
                    onValueChange={([v]) => onParameterChange(param.key, v)}
                    min={param.min}
                    max={param.max}
                    step={param.step}
                    className="w-full"
                    data-testid={`slider-${condition.type}-${param.key}`}
                  />
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>
        </>
      )}
    </div>
  );
}
