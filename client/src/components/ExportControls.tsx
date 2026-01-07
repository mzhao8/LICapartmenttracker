import { Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { HexCell } from '@shared/schema';

interface ExportControlsProps {
  cells: HexCell[];
  isComputing: boolean;
}

export function ExportControls({ cells, isComputing }: ExportControlsProps) {
  const handleExportGeoJSON = () => {
    const geojson = {
      type: 'FeatureCollection',
      features: cells.map(cell => ({
        type: 'Feature',
        properties: {
          h3Index: cell.h3Index,
          finalScore: cell.finalScore,
          ...cell.scores,
          metrics: cell.metrics,
        },
        geometry: {
          type: 'Point',
          coordinates: cell.centroid,
        }
      }))
    };

    downloadFile(
      JSON.stringify(geojson, null, 2),
      'lic-suitability-scores.geojson',
      'application/geo+json'
    );
  };

  const handleExportCSV = () => {
    if (cells.length === 0) return;

    const headers = [
      'h3_index',
      'longitude',
      'latitude',
      'final_score',
      ...Object.keys(cells[0].scores).map(k => `score_${k}`),
      ...Object.keys(cells[0].metrics).map(k => `metric_${k}`),
    ];

    const rows = cells.map(cell => [
      cell.h3Index,
      cell.centroid[0],
      cell.centroid[1],
      cell.finalScore,
      ...Object.values(cell.scores),
      ...Object.values(cell.metrics),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    downloadFile(csv, 'lic-suitability-scores.csv', 'text/csv');
  };

  return (
    <div className="px-4 py-4 border-t border-border bg-sidebar">
      <div className="flex items-center gap-2 mb-3">
        <Download className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Export Data
        </span>
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportGeoJSON}
          disabled={cells.length === 0 || isComputing}
          className="flex-1 text-xs gap-1"
          data-testid="export-geojson"
        >
          <FileJson className="w-3 h-3" />
          GeoJSON
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
          disabled={cells.length === 0 || isComputing}
          className="flex-1 text-xs gap-1"
          data-testid="export-csv"
        >
          <FileSpreadsheet className="w-3 h-3" />
          CSV
        </Button>
      </div>
    </div>
  );
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
