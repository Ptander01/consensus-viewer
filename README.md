# Data Center Consensus Dashboard

An interactive map, data table and charting interface over 5,599 data-centre
buildings resolved into 3,988 campuses across 147 countries. Records arriving from
different sources with different names for the same physical site are clustered by
spatial proximity into a Universal Campus ID, so `Equinix DC1-DC15,DC21-DC22 -
Ashburn` and its neighbours resolve to one campus rather than fifteen dots.
MapLibre GL for the map, Apache ECharts for the statistics, TanStack Table for the
filterable grid. Static build — no backend, no API keys.

This is the public rebuild of a consensus model built at Meta. The private version
reconciles nine commercial and internal sources; this one demonstrates the same
harmonisation method on data anyone can download.

![Campus-level consensus map with confidence colouring](docs/hero.webp)

*Placeholder still. Map filtering, campus drill-down and the linked charts are all interactive — a demo GIF replaces this.*

**Live → [aidatacentertracker.vercel.app](https://aidatacentertracker.vercel.app/)**
· **Case study → [pta-portfolio.vercel.app/work/consensus-viewer](https://pta-portfolio.vercel.app/work/consensus-viewer)**

---

## What's in it

| | Count |
|---|---|
| Buildings | 5,599 |
| Campuses after clustering | 3,988 |
| Combined layer (buildings ∪ campuses) | 9,587 |
| Countries | 147 |
| Sources | 2 — PeeringDB (5,263) and OpenStreetMap (336) |

### The Universal Campus ID

The clustering key. Nearby records belonging to the same operator collapse to one
human-readable identifier:

```
{country}-{state}-{city}-{nnn}      US-VA-Ashburn-001
```

That is what lets a table row, a map dot and a chart segment all refer to the same
physical campus without any source agreeing on an ID scheme.

**The details that would have made it wrong:**

- **Clustering happens before aggregation, not after.** Roll up first and you
  count the same campus once per source; cluster first and the counts mean
  something. The 5,599 → 3,988 reduction *is* the deduplication.
- **Capacity is empty, and the dashboard says so.** Neither PeeringDB nor
  OpenStreetMap publishes facility power, so `full_capacity_mw` is null on every
  record here and the capacity KPIs read zero. That is honest rather than broken —
  the private version's capacity comes from licensed sources that cannot be
  republished. A demo that invented plausible megawatts would have looked better
  and been worthless.
- **`company_clean` is a normalised field, not the raw string.** Operators appear
  under many spellings across sources; the taxonomy collapses them so filtering by
  operator returns a complete set rather than one spelling of it.

---

## Data provenance

**This is real data from open sources, not a synthetic dataset.** Every facility
here is a genuine record from:

- **[PeeringDB](https://www.peeringdb.com/)** — the public interconnection
  database; 5,263 facilities
- **[OpenStreetMap](https://www.openstreetmap.org/copyright)** — ODbL licensed;
  336 facilities

What was removed for this build is the licensed vendor data and the internal
reference set, along with the capacity figures that came with them. The
harmonisation, clustering and rendering are the same code paths; only the inputs
are narrower.

*(An earlier version of this README described the dataset as synthetic. It is not,
and the open provenance is the more useful claim.)*

---

## Architecture

```mermaid
flowchart LR
    PDB["PeeringDB"]:::src
    OSM["OpenStreetMap (ODbL)"]:::src
    PIPE["harmonise + UCID clustering<br/>(offline, Python)"]
    GJ["public/data/*.geojson<br/>buildings, campuses, combined"]:::gen
    STAT["statistics.json<br/>precomputed rollups"]:::gen
    LK["lookups.json<br/>filter vocabularies"]:::gen

    MAP["MapLibre GL map"]
    TBL["TanStack Table"]
    CH["ECharts panels"]
    STATE{{"shared filter state"}}

    PDB --> PIPE
    OSM --> PIPE
    PIPE --> GJ
    PIPE --> STAT
    PIPE --> LK
    GJ --> STATE
    STAT --> STATE
    LK --> STATE
    STATE --> MAP
    STATE --> TBL
    STATE --> CH

    classDef src fill:#1f2933,stroke:#7ecfb2,color:#e6edf3
    classDef gen fill:#22272e,stroke:#f0c96e,color:#e6edf3
```

The important edge: **statistics are precomputed at build time, not derived in the
browser.** Recomputing rollups over 9,587 features on every filter change is what
makes a dashboard feel slow; `statistics.json` is generated once and the client
only slices it.

---

## Quickstart

```bash
npm install
npm run dev
```

No API keys and no accounts. All data is committed under `public/data/`.

```bash
npm run build
```

Produces a fully static bundle — deployable to any static host.

---

## Using it

- **Filters are global.** Choosing an operator narrows the map, the table and the
  charts at once, because all three read one filter state rather than holding
  their own.
- **The table exports what you are looking at**, not the whole dataset — a filtered
  view is usually the thing worth taking away.
- **Zoom controls granularity.** Campuses render at all zoom levels; individual
  buildings appear once you are close enough for them to be distinguishable
  instead of overlapping into a blob.

---

## Project layout

```
public/data/
  buildings.geojson   5,599 building-level records
  campuses.geojson    3,988 campuses after UCID clustering
  combined.geojson    the union both layers render from
  statistics.json     precomputed rollups by company, source, region, status, year
  lookups.json        filter vocabularies, and the display order for each
src/                  React app — map, table, charts, shared filter state
```

---

## Limits

**No capacity data.** See above. The KPIs that depend on megawatts are structurally
zero in this build.

**Coverage is what the open sources cover.** PeeringDB is strong on
interconnection and colocation facilities and weak on hyperscale campuses that do
not peer publicly. OpenStreetMap coverage varies enormously by country. The 147
countries here reflect where those two projects have contributors, not where data
centres are.

**Clustering is spatial and name-normalised, not authoritative.** Two adjacent
operators in one building park can merge; one campus spanning a wide site can
split. The private version scores this against a ground-truth reference; this
build has nothing to score against.

**Static snapshot.** Data was generated on 2026-04-03 and does not refresh.

---

## Stack

React · MapLibre GL JS · Apache ECharts · TanStack Table · Vite. Static build,
deployed on Vercel.
