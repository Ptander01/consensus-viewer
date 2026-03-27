# Data Center Consensus Dashboard

> **Live Demo:** [aidatacentertracker.vercel.app](https://aidatacentertracker.vercel.app/)

A web application designed to visualize and analyze global data center infrastructure across multiple intelligence sources. This dashboard aggregates conflicting facility data, clusters it into unified campuses, and provides an interactive map, data table, and charting interface to explore capacity, status, and essential site metrics.

**Note:** This repository contains a sanitized version of the application. All proprietary data, internal company references, and sensitive coordinates have been removed and replaced with a robust synthetic dataset for demonstration purposes.

## Key Features

- **Interactive Global Map:** Built with MapLibre GL JS, featuring custom SVG arc status indicators, dynamic zooming, and cluster-level to building-level drill-downs.
- **Comprehensive Filtering:** Filter by company type (Hyperscaler, Colocation, Enterprise), region, country, facility status, tier, and capacity ranges.
- **Data Table View:** A robust, paginated data grid built with TanStack Table for deep dives into specific facility metrics.
- **Analytics Charts:** ECharts-powered visualizations showing capacity distribution by company, status breakdowns, and regional trends.
- **Light/Dark Mode:** Full theme support with tailored map basemaps (CARTO) and UI colors.
- **Client-Side Export:** Export filtered data as CSV or GeoJSON directly from the browser.

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 18 + TypeScript |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS (Glassmorphism UI) |
| **Mapping** | MapLibre GL JS |
| **Charts** | Apache ECharts (echarts-for-react) |
| **Tables** | TanStack Table |
| **Icons** | Lucide React |
| **Hosting** | Vercel (static deployment) |

## Getting Started

### Prerequisites
- Node.js (v18+)
- pnpm

### Install and Run

```bash
pnpm install
pnpm dev
```

The dashboard will be available at `http://localhost:5173`.

### Build for Production

```bash
pnpm build
```

Output is generated in the `dist/` directory, ready for static hosting.

## Data Architecture

The application loads all data from static JSON/GeoJSON files in `public/data/` at startup, with all filtering and aggregation performed client-side:

| File | Description |
|---|---|
| `campuses.geojson` | Aggregated campus-level data (120 campuses) |
| `buildings.geojson` | Individual building-level data (280 buildings) |
| `combined.geojson` | Unified dataset for search and broad filtering |
| `lookups.json` | Filter dropdown options and metadata |
| `statistics.json` | Pre-calculated KPI metrics |

## Portfolio Context

This project demonstrates expertise in geospatial data visualization, frontend application development, and handling complex, multi-source data reconciliation challenges in the critical infrastructure sector.
