// MapLibre style for a clean, minimal base map
export const mapStyle = {
  version: 8 as const,
  name: "LIC Apartment Hunter",
  sources: {
    osm: {
      type: "raster" as const,
      tiles: [
        "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png"
      ],
      tileSize: 256,
      attribution: "&copy; OpenStreetMap contributors"
    },
    carto_light: {
      type: "raster" as const,
      tiles: [
        "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png"
      ],
      tileSize: 256,
      attribution: "&copy; CARTO"
    },
    carto_dark: {
      type: "raster" as const,
      tiles: [
        "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png"
      ],
      tileSize: 256,
      attribution: "&copy; CARTO"
    }
  },
  layers: [
    {
      id: "base",
      type: "raster" as const,
      source: "carto_light"
    }
  ]
};

export const darkMapStyle = {
  ...mapStyle,
  layers: [
    {
      id: "base",
      type: "raster" as const,
      source: "carto_dark"
    }
  ]
};

// LIC center coordinates
export const LIC_CENTER: [number, number] = [-73.9442, 40.7447];
export const LIC_ZOOM = 14;

// Viridis-like color scale for heatmap (score 0-100)
export const SCORE_COLOR_SCALE: [number, number, number, number][] = [
  [68, 1, 84, 200],      // 0 - dark purple
  [72, 40, 120, 200],    // 12.5
  [62, 74, 137, 200],    // 25
  [49, 104, 142, 200],   // 37.5
  [38, 130, 142, 200],   // 50
  [31, 158, 137, 200],   // 62.5
  [53, 183, 121, 200],   // 75
  [109, 205, 89, 200],   // 87.5
  [180, 222, 44, 200],   // 100 - bright yellow-green
];

export function getScoreColor(score: number): [number, number, number, number] {
  const normalizedScore = Math.max(0, Math.min(100, score)) / 100;
  const index = Math.floor(normalizedScore * (SCORE_COLOR_SCALE.length - 1));
  const nextIndex = Math.min(index + 1, SCORE_COLOR_SCALE.length - 1);
  const t = (normalizedScore * (SCORE_COLOR_SCALE.length - 1)) - index;
  
  const c1 = SCORE_COLOR_SCALE[index];
  const c2 = SCORE_COLOR_SCALE[nextIndex];
  
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * t),
    Math.round(c1[1] + (c2[1] - c1[1]) * t),
    Math.round(c1[2] + (c2[2] - c1[2]) * t),
    c1[3]
  ];
}

// Individual layer colors
export const LAYER_COLORS = {
  subway_stops: [0, 120, 215, 255] as [number, number, number, number],
  grocery_stores: [76, 175, 80, 255] as [number, number, number, number],
  rail_lines: [156, 39, 176, 200] as [number, number, number, number],
  major_roads: [255, 152, 0, 180] as [number, number, number, number],
  flood_zones: [33, 150, 243, 100] as [number, number, number, number],
  trees: [46, 125, 50, 180] as [number, number, number, number],
  noise_complaints: [244, 67, 54, 200] as [number, number, number, number],
  construction_permits: [255, 193, 7, 200] as [number, number, number, number],
};
