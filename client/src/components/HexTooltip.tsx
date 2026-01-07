import type { HexCell } from '@shared/schema';
import { conditionMeta } from '@/lib/conditionMeta';
import { conditionTypes } from '@shared/schema';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';

interface HexTooltipProps {
  cell: HexCell;
  position: { x: number; y: number };
}

export function HexTooltip({ cell, position }: HexTooltipProps) {
  return (
    <Card
      className="absolute pointer-events-none z-50 w-72 bg-background/95 backdrop-blur-md border-border p-4 shadow-xl"
      style={{
        left: position.x + 16,
        top: position.y - 16,
        transform: position.x > window.innerWidth - 320 ? 'translateX(-110%)' : 'none',
      }}
      data-testid="hex-tooltip"
    >
      <div className="text-center mb-3">
        <span className="text-xs text-muted-foreground uppercase tracking-wide">
          Suitability Score
        </span>
        <div 
          className="text-4xl font-mono font-bold mt-1"
          style={{
            color: getScoreTextColor(cell.finalScore)
          }}
          data-testid="tooltip-final-score"
        >
          {Math.round(cell.finalScore)}
        </div>
      </div>

      <Separator className="my-3" />

      <div className="space-y-2">
        {conditionTypes.map(type => {
          const meta = conditionMeta[type];
          const score = cell.scores[type];
          const metric = cell.metrics[type];
          
          if (score === undefined) return null;

          const Icon = meta.icon;
          const normalizedScore = score * 100;

          return (
            <div key={type} className="flex items-center gap-2">
              <Icon className="w-3 h-3 text-muted-foreground shrink-0" />
              <span className="text-xs text-muted-foreground w-20 truncate">
                {meta.label}
              </span>
              <div className="flex-1">
                <Progress 
                  value={normalizedScore} 
                  className="h-1.5"
                />
              </div>
              <span className="text-xs font-mono w-8 text-right">
                {Math.round(normalizedScore)}
              </span>
            </div>
          );
        })}
      </div>

      <Separator className="my-3" />

      <div className="text-xs text-muted-foreground">
        <span className="font-mono text-foreground/60">{cell.h3Index.slice(0, 12)}...</span>
      </div>
    </Card>
  );
}

function getScoreTextColor(score: number): string {
  if (score >= 70) return 'hsl(142, 76%, 36%)'; // green
  if (score >= 50) return 'hsl(47, 100%, 45%)'; // yellow
  if (score >= 30) return 'hsl(25, 95%, 53%)'; // orange
  return 'hsl(0, 72%, 50%)'; // red
}
