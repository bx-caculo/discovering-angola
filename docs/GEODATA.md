# Geodata
- Source: Natural Earth 10m Admin 1 (naturalearthdata.com), public domain. Subset kept in `content/archive/originals/ne_10m_admin_1_AGO.geojson`.
- Build: `python3 scripts/build_geodata.py` → `src/data/angola-provinces.json` (21 KB, topology-preserving simplification 0.02°).
- **Known gap:** reflects the 18-province division before 2024. Verified (news/legal sources, 2024–2026): Icolo e Bengo (from Luanda), Moxico Leste (from Moxico), Cuando and Cubango (from Cuando Cubango) now exist, total 21 provinces / 326 municipalities. Their boundaries are not drawn; parent provinces carry a `splitInto2024` flag shown in the UI.
- Not for navigation, legal or administrative use. Why not geoBoundaries/OCHA: unreachable from the build network (Git LFS / HDX blocked).
