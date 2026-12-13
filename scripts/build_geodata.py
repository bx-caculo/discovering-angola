#!/usr/bin/env python3
"""Builds src/data/angola-provinces.json from Natural Earth 10m admin-1 (public domain), Angola subset.
No boundary is invented: geometry is only simplified (topology-preserving, ~2 km) for web delivery."""
import json, os
from shapely.geometry import shape, mapping
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=json.load(open(f"{R}/content/archive/originals/ne_10m_admin_1_AGO.geojson"))
SPLIT={"AO-LUA":["Icolo e Bengo"],"AO-MOX":["Moxico Leste"],"AO-CCU":["Cuando","Cubango"]}  # 2024 reform, verified via news/legal sources
out=[]
for f in src["features"]:
    p=f["properties"]; g=shape(f["geometry"]).simplify(0.02,preserve_topology=True)
    polys=list(g.geoms) if g.geom_type=="MultiPolygon" else [g]
    shapes=[[[ [round(x,3),round(y,3)] for x,y in ring.coords] for ring in [poly.exterior,*poly.interiors]] for poly in polys if poly.area>1e-4]
    c=g.representative_point()
    out.append({"id":p["iso_3166_2"],"name":p["name"],"center":[round(c.x,3),round(c.y,3)],"splitInto2024":SPLIT.get(p["iso_3166_2"]),"polygons":shapes})
out.sort(key=lambda x:x["name"])
meta={"source":"Natural Earth 10m Admin 1 – States, Provinces (naturalearthdata.com)","license":"Public domain","vintage":"Pre-2024 administrative division (18 provinces)",
      "currentProvinceCount":21,"note":"Icolo e Bengo, Moxico Leste, Cuando and Cubango were created in 2024; their boundaries are NOT represented because no verified dataset was available. Not for navigation or legal use.",
      "simplification":"Shapely simplify 0.02 deg, topology preserved"}
json.dump({"meta":meta,"provinces":out},open(f"{R}/src/data/angola-provinces.json","w"),ensure_ascii=False,separators=(",",":"))
print(len(out),"provinces",os.path.getsize(f"{R}/src/data/angola-provinces.json")//1024,"KB","points",sum(len(r) for o in out for poly in o["polygons"] for r in poly))
