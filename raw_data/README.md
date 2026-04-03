# Raw Source Data

Archived raw downloads from open-source data providers.
These are the original files before transformation into the dashboard schema.

| File | Source | Records | License | Downloaded |
|------|--------|---------|---------|------------|
| peeringdb_facilities.json.zip | PeeringDB (peeringdb.com) | 5,859 facilities | CC BY 4.0 | 2026-03-26 |
| osm_data_centers.json.zip | OpenStreetMap (Overpass API) | 336 elements (5 US states) | ODbL | 2026-03-26 |

## Re-running Transforms

To regenerate the dashboard data files from these raw sources:
1. Unzip the files into this folder
2. Run the transform script (see data/scripts/transform_consensus.py)
