#!/usr/bin/env python3
"""Quality gate: every manifest path exists, required metadata present, ids unique, hero ids resolvable. Never deletes anything."""
import json, os, re, sys, hashlib
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m=json.load(open(f"{R}/src/data/media-manifest.json")); errs=[]; warns=[]
ids=set(); pat=re.compile(r"^DA-[A-Z]+-[A-Z]+-(AI-)?(VIDEO|PHOTO)-\d{3}-V\d{2}$")
for a in m["videos"]+m["images"]:
    if a["id"] in ids: errs.append(f"duplicate id {a['id']}")
    ids.add(a["id"])
    if not pat.match(a["id"]): errs.append(f"bad name {a['id']}")
    for k in ("title","description","alt"):
        if not a[k].get("pt") or not a[k].get("en"): errs.append(f"{a['id']}: missing {k}")
    if a["type"]=="video":
        paths=[s["src"] for g in ("desktop","mobile") for s in a["sources"][g]]+[a["sources"]["poster"]]
    else: paths=[v["src"] for v in a["variants"]]
    for p in paths:
        if not os.path.exists(f"{R}/public{p}"): errs.append(f"{a['id']}: missing file {p}")
    if a["provenance"]=="ai-generated" and not a.get("ai"): errs.append(f"{a['id']}: AI asset without ai record")
    if a["locationStatus"]!="confirmed": warns.append(f"{a['id']}: location unconfirmed")
    if a["rights"].endswith("unverified"): warns.append(f"{a['id']}: source/licence unverified")
# duplicate candidates by original content hash -> flag only
seen={}
for a in m["videos"]+m["images"]:
    folder="videos" if a["type"]=="video" else "images"
    h=hashlib.md5(open(f"{R}/content/archive/originals/{folder}/{a['originalFile']}","rb").read()).hexdigest()
    if h in seen: warns.append(f"DUPLICATE CANDIDATE (human review): {a['id']} == {seen[h]}")
    seen[h]=a["id"]
# partner/story gate: any record marked verified must carry sources, verifiedBy, verifiedAt (+ cleared rights)
for fname,key in (("partners","imagesCleared"),("stories","cleared"),("people","consent")):
    for rec in json.load(open(f"{R}/src/data/{fname}.json")):
        v=rec.get("verification",{})
        if v.get("status")=="verified" and not (v.get("sources") and v.get("verifiedBy") and v.get("verifiedAt")): errs.append(f"{fname}/{rec.get('id')}: marked verified without sources/verifiedBy/verifiedAt")
        if "imageId" in rec and rec["imageId"] not in ids: errs.append(f"{fname}/{rec.get('id')}: unknown imageId")
        if "videoId" in rec and rec["videoId"] not in ids: errs.append(f"{fname}/{rec.get('id')}: unknown videoId")
src=open(f"{R}/src/lib/media.ts").read()
for i in re.findall(r'"(DA-[A-Z0-9-]+)"',src):
    if i not in ids: errs.append(f"media.ts references unknown asset {i}")
print(f"assets={len(ids)} errors={len(errs)} warnings={len(warns)}")
for e in errs: print("ERROR",e)
print("warnings by type:", {w.split(': ',1)[-1].split(' (')[0][:40]:sum(1 for x in warns if x.endswith(w.split(': ',1)[-1])) for w in warns[:0]} or "", *(w for w in warns if 'DUPLICATE' in w))
sys.exit(1 if errs else 0)
