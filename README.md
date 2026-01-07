# LIC Apartment Hunter

A geospatial analysis web application for finding ideal apartment locations in Long Island City, NYC. The app computes suitability scores based on multiple configurable factors and displays results as an interactive heatmap overlay.

## Features

- **Interactive Map**: MapLibre GL-powered base map with deck.gl hexagonal grid visualization
- **H3 Hexagon Scoring**: Uber's H3 spatial indexing system for precise area analysis
- **6 Configurable Scoring Conditions**:
  - Transit Access (distance to subway/rail stations)
  - Grocery Proximity (distance to supermarkets and grocery stores)
  - Noise Levels (rail lines, roads, and complaint data)
  - Construction Activity (active permits and new building projects)
  - Flood Risk (FEMA flood zone data)
  - Greenness (tree density and green space)
- **Preset Configurations**: Quick-select profiles for different priorities (Transit Lover, Quiet Life, etc.)
- **Layer Controls**: Toggle visibility of individual data layers
- **Resolution Control**: Adjust H3 hexagon size for different analysis granularity
- **Export Functionality**: Download analysis results as GeoJSON or CSV
- **Dark Mode**: Full light/dark theme support
- **Mobile Responsive**: Collapsible drawer interface for mobile devices

## Tech Stack

### Frontend
- React with TypeScript
- Vite for build tooling
- MapLibre GL for base map rendering
- deck.gl for data visualization layers
- Tailwind CSS with shadcn/ui components
- TanStack React Query for data fetching

### Backend
- Node.js with Express
- TypeScript with ESM modules
- H3-js for hexagonal spatial indexing
- Turf.js for geospatial calculations

### Data Sources
- **Transit Stations**: OpenStreetMap (subway, light rail, LIRR)
- **Grocery Stores**: OpenStreetMap (supermarkets, convenience stores)
- **Rail Lines**: OpenStreetMap (filtered to above-ground only)
- **Major Roads**: OpenStreetMap (primary, secondary, tertiary)
- **Flood Zones**: Simulated FEMA data (waterfront areas)
- **Noise/Construction**: Simulated 311 and DOB data

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5000`.

### Fetching Fresh Data

To update the geographic data from OpenStreetMap:

```bash
npx tsx server/scripts/fetchNYCData.ts
```

This fetches real data for:
- Transit stations (subway, light rail)
- Grocery stores
- Rail lines (with tunnel/bridge properties)
- Major roads

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MapView.tsx      # Main map component with deck.gl layers
│   │   │   ├── Sidebar.tsx      # Control panel with conditions
│   │   │   └── LayerControls.tsx # Data layer visibility toggles
│   │   ├── pages/
│   │   │   └── Home.tsx         # Main application page
│   │   └── lib/
│   │       └── mapStyles.ts     # Map styling and layer colors
├── server/
│   ├── data/                    # GeoJSON data files
│   ├── scripts/
│   │   └── fetchNYCData.ts      # Data ingestion script
│   ├── storage.ts               # Data layer management and scoring
│   └── routes.ts                # API endpoints
└── shared/
    └── schema.ts                # TypeScript types and Zod schemas
```

## API Endpoints

- `GET /api/boundaries` - Available analysis boundaries
- `GET /api/boundaries/:id` - Specific boundary details
- `GET /api/boundaries/:id/layers` - Data layers for a boundary
- `POST /api/boundaries/:id/scores` - Compute suitability scores
- `GET /api/presets` - Available preset configurations

## Scoring Algorithm

Each hexagon cell receives a score from 0-100 based on weighted conditions:

1. **Transit Score**: Higher for cells closer to subway stations
2. **Grocery Score**: Higher for cells with nearby grocery stores
3. **Noise Score**: Lower near rail lines, roads, and complaint clusters
4. **Construction Score**: Lower in areas with active construction
5. **Flood Score**: Zero for cells in flood zones
6. **Greenness Score**: Higher for cells with more trees nearby

The final score is a weighted average based on user-configured weights (0-10 scale).

## License

MIT
