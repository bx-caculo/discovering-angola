#!/usr/bin/env python3
"""Dot-matrix of Angola's national outline for Scene 10. Source: src/data/angola-provinces.json (Natural Earth).
The union of provinces = national territory; the 2024 subdivisions do not change it. Pure sampling: nothing invented."""
import json, math, os
from shapely.geometry import shape, Polygon, Point
from shapely.ops import unary_union
from shapely.prepared import prep
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open(f"{R}/src/data/angola-provinces.json"))
LON0,LAT0=17.5,-11.2; K=math.cos(LAT0*math.pi/180); STEP=0.15
polys=[]
for p in d["provinces"]:
    for poly in p["polygons"]:
        polys.append(Polygon(poly[0],[h for h in poly[1:]]).buffer(0))
U=unary_union(polys).buffer(0.01); P=prep(U)
minx,miny,maxx,maxy=U.bounds
x0=int(math.floor((minx-LON0)*K/STEP)); x1=int(math.ceil((maxx-LON0)*K/STEP))
y0=int(math.floor((miny-LAT0)/STEP)); y1=int(math.ceil((maxy-LAT0)/STEP))
inside=set()
for ix in range(x0,x1+1):
    for iy in range(y0,y1+1):
        lon=ix*STEP/K+LON0; lat=iy*STEP+LAT0
        if P.contains(Point(lon,lat)): inside.add((ix,iy))
out=[]
for (ix,iy) in sorted(inside):
    edge=int(any((ix+dx,iy+dy) not in inside for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))))
    out+= [ix,iy,edge]
cx=(x0+x1)//2; cy=(y0+y1)//2
json.dump({"step":STEP,"cx":cx,"cy":cy,"yMin":y0-cy,"yMax":y1-cy,"pts":[v if i%3==2 else v-(cx if i%3==0 else cy) for i,v in enumerate(out)],
           "meta":{"source":"Natural Earth admin-1 (public domain), union of provinces","note":"Illustrative dot-matrix of the national outline"}},
          open(f"{R}/src/data/angola-dots.json","w"),separators=(",",":"))
print(len(out)//3,"dots","edge",sum(out[2::3]),"KB",os.path.getsize(f"{R}/src/data/angola-dots.json")//1024)
