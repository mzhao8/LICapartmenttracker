# LIC Apartment Hunter

## Overview

LIC Apartment Hunter is a geospatial analysis web application that generates and displays "ideal area" heatmaps for apartment hunting in Long Island City, NYC. The app computes suitability scores based on configurable conditions like transit access, grocery proximity, noise levels, construction activity, flood risk, and greenness. Users can visualize results on an interactive map with H3 hexagonal grid overlays, adjust condition weights and parameters, and export analysis data.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, custom hooks for local UI state
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Mapping**: MapLibre GL for base map rendering, deck.gl for hexagon and data layer visualization
- **Spatial Indexing**: H3 library for hexagonal grid cells with configurable resolution

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful JSON endpoints under `/api/*`
- **Development**: Vite dev server middleware for HMR during development
- **Production**: Static file serving from built assets

### Data Flow
1. Frontend requests boundary and layer data from backend API
2. Backend returns cached geospatial features (subway stops, grocery stores, flood zones, etc.)
3. User configures scoring conditions (weights, parameters) and clicks "Compute Scores"
4. Backend computes suitability scores using H3 hexagon cells and scoring algorithms
5. Scores are rendered as heatmap overlays on the map using deck.gl

### Error Handling
- WebGL unavailability: MapView shows graceful fallback message while sidebar remains functional
- API errors: Toast notifications inform user of failures with descriptive messages
- Scoring computation continues to work even when map rendering is unavailable

### Key Design Patterns
- **Condition System**: Modular condition types (transit, grocery, noise, etc.) with enable/disable toggles, weight sliders (0-10), and customizable parameters
- **Preset System**: Pre-configured condition bundles for common use cases
- **Layer Visibility**: Toggle individual data layers (subway stops, flood zones, etc.) on the map
- **Debounced Updates**: Condition changes are debounced before triggering recomputation
- **Export Functionality**: GeoJSON and CSV export of computed scores

### Schema Design
- Zod schemas in `shared/schema.ts` define data structures shared between frontend and backend
- Key types: ConditionConfig, HexCell, Boundary, GeoFeature, Preset
- Drizzle ORM configured for PostgreSQL (schema exists but primarily using in-memory storage currently)

## External Dependencies

### Database
- **PostgreSQL**: Configured via Drizzle ORM with connection through `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations stored in `/migrations` directory

### Mapping Services
- **CARTO Basemaps**: Light and dark tile layers for base map
- **OpenStreetMap**: Attribution for underlying map data

### Data Sources (Planned/Simulated)
- NYC Open Data via Socrata API (311 complaints, DOB permits, flood maps)
- MTA GTFS for subway stop locations
- OpenStreetMap Overpass API for amenities
- Currently using simulated/cached data in `server/storage.ts`

### NPM Packages (Key Dependencies)
- `h3-js`: Uber's H3 hexagonal spatial indexing
- `@turf/turf`: Geospatial analysis utilities
- `maplibre-gl`: Open-source map rendering
- `@deck.gl/*`: WebGL-powered data visualization layers
- `@tanstack/react-query`: Async state management
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- Radix UI primitives: Accessible component foundations