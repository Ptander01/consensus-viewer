# Data Center Consensus Dashboard

A full-stack web application designed to visualize and analyze global data center infrastructure across multiple intelligence sources. This dashboard aggregates conflicting facility data, clusters it into unified campuses, and provides an interactive map, data table, and charting interface to explore capacity, status, and essential site metrics.

**Note:** This repository contains a sanitized version of the application. All proprietary data, internal company references, and sensitive coordinates have been removed and replaced with a robust synthetic dataset for demonstration purposes.

## Key Features

- **Interactive Global Map:** Built with MapLibre GL JS, featuring custom SVG arc status indicators, dynamic zooming, and cluster-level to building-level drill-downs.
- **Comprehensive Filtering:** Filter by company type (Hyperscaler, Colocation, Enterprise), region, country, facility status, tier, and capacity ranges.
- **Data Table View:** A robust, paginated data grid built with TanStack Table for deep dives into specific facility metrics.
- **Analytics Charts:** ECharts-powered visualizations showing capacity distribution by company, status breakdowns, and regional trends.
- **Light/Dark Mode:** Full theme support with tailored map basemaps (CARTO) and UI colors.

## Tech Stack

### Frontend
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS (Glassmorphism UI design)
- **Mapping:** MapLibre GL JS
- **Charts:** Apache ECharts (`echarts-for-react`)
- **Tables:** TanStack Table
- **Icons:** Lucide React

### Backend
- **Framework:** FastAPI (Python)
- **Server:** Uvicorn
- **Data:** JSON-based synthetic datasets (Campuses, Buildings, Lookups, Statistics)

## Getting Started

### Prerequisites
- Node.js (v18+)
- pnpm
- Python 3.9+

### 1. Start the Backend API

Navigate to the backend directory, install dependencies, and start the FastAPI server:

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.

### 2. Start the Frontend

In a new terminal, navigate to the frontend directory, install dependencies, and start the Vite development server:

```bash
cd frontend
pnpm install
pnpm dev
```

The dashboard will be available at `http://localhost:5173`.

## Data Architecture

The application relies on several synthetic data files located in `data/` (served by the backend) and `frontend/public/data/` (for static fallbacks):

- `campuses.geojson`: Aggregated campus-level data.
- `buildings.geojson`: Individual building-level data.
- `combined.geojson`: A unified dataset for search and broad filtering.
- `lookups.json`: Filter dropdown options and metadata.
- `statistics.json`: Pre-calculated KPI metrics.

## Portfolio Context

This project demonstrates expertise in geospatial data visualization, full-stack application development, and handling complex, multi-source data reconciliation challenges in the critical infrastructure sector.
