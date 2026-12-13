#!/usr/bin/env python3
"""Phase 0 media intake. Originals in content/archive/originals are NEVER modified.
Generates: public/media/** derivatives, src/data/media-manifest.json, docs/MEDIA-MANIFEST.csv.
Unknown facts stay null (no invented data). Re-runnable."""
import os, json, csv, base64, io, subprocess, datetime
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = f"{ROOT}/content/archive/originals"
PUB = f"{ROOT}/public/media"
TODAY = "2026-12-09"

# ---- Catalog: keyed by ORIGINAL file (video: exact name; image: sorted index) ----
# loc status is always 'unconfirmed' until a human validates; hints are internal review notes.
VIDEOS = [
 ("2026-12-07_17-24-56_Lumina_1.mp4","DESERT","001","Lumina","Dunas ao amanhecer","Desert dunes at dawn","Vista aérea sobre dunas de areia dourada.","Aerial view over golden sand dunes.","Dunas de areia douradas vistas de cima","Aerial golden sand dunes","Possível Namibe — confirmar."),
 ("2026-12-08_19-30-53_Lumina_1.mp4","WATERFALL","001","Lumina","Cascata entre a neblina","Waterfall in the mist","Grande cascata rodeada de floresta e neblina.","Large waterfall surrounded by forest and mist.","Grande cascata com neblina sobre a floresta","Large waterfall with mist over forest","Possível Kalandula — confirmar."),
 ("2026-12-08_19-32-00_Lumina_1.mp4","URBAN","001","Lumina","Baía urbana ao pôr do sol","Urban bay at sunset","Baía com marginal e edifícios ao pôr do sol.","Bay with waterfront promenade and buildings at sunset.","Baía urbana com edifícios ao pôr do sol","Urban bay with skyline at sunset","Possível Baía de Luanda — confirmar."),
 ("2026-12-08_19-33-44_Lumina_1.mp4","COAST","001","Lumina","Costa e duna","Coast and dune","Estrada costeira entre o oceano e uma duna enorme.","Coastal track between the ocean and a huge dune.","Jipe numa praia junto a uma duna","Jeep on a beach beside a dune","Possível costa do Namibe — confirmar."),
 ("2026-12-08_19-40-57_Lumina_1.mp4","COAST","002","Lumina","Cidade costeira ao entardecer","Coastal town at dusk","Vista aérea de uma cidade costeira junto ao mar.","Aerial view of a coastal town by the sea.","Cidade costeira vista de cima","Coastal town from above","Local desconhecido — confirmar."),
 ("2026-12-08_19-43-03_Lumina_1.mp4","MOUNTAIN","001","Lumina","Rochas monumentais","Monumental rocks","Formações rochosas arredondadas sobre savana.","Rounded rock formations above savanna.","Formações rochosas sobre savana verde","Rock formations above green savanna","Possível Pungo Andongo — confirmar."),
 ("2026-12-08_19-50-36_Lumina_1.mp4","MOUNTAIN","002","Lumina","Falésias de rocha e vegetação","Cliffs of rock and greenery","Falésias de rocha avermelhada cobertas de vegetação.","Reddish rock cliffs covered in vegetation.","Falésias rochosas com vegetação","Rocky cliffs with vegetation","Local desconhecido — confirmar."),
 ("PixVerse_V6_Image_Text_540P_Create_an_extraord.mp4","WATERFALL","002","PixVerse","Cascata na floresta","Waterfall in the forest","Cascata distante com raios de luz sobre a floresta.","Distant waterfall with light rays over the forest.","Cascata distante sobre floresta com raios de luz","Distant waterfall over forest with light rays","Local desconhecido — confirmar."),
]
# images: (category, seq-in-cat assigned automatically, pt title, en title, alt pt, alt en, hint)
IMAGES = [
 ("COAST","Praia vista de cima","Beach from above","Onda a rebentar numa praia de areia vista de cima","Wave breaking on a sandy beach seen from above"),
 ("HOSPITALITY","Resort à beira-mar","Seaside resort","Resort moderno com piscina junto ao mar","Modern seaside resort with pool"),
 ("HOSPITALITY","Piscina com esplanada","Pool with terrace","Piscina com esplanada coberta","Swimming pool with covered terrace"),
 ("URBAN","Baía e cidade ao pôr do sol","Bay and city at sunset","Baía com edifícios altos ao pôr do sol","Bay with high-rise buildings at sunset"),
 ("GASTRONOMY","Mesa de gastronomia local","Local dishes","Pratos de peixe e acompanhamentos numa mesa","Fish dishes and sides on a table"),
 ("URBAN","Península urbana ao pôr do sol","Urban peninsula at sunset","Vista aérea de uma península urbana ao pôr do sol","Aerial view of an urban peninsula at sunset"),
 ("CULTURE","Mulheres com adornos tradicionais","Women in traditional adornments","Grupo de mulheres com colares e adornos coloridos","Group of women with colourful necklaces and adornments"),
 ("CULTURE","Desfile de dança tradicional","Traditional dance parade","Dançarinos em trajes estampados num desfile","Dancers in patterned costumes in a parade"),
 ("MOUNTAIN","Rochas avermelhadas e vegetação","Reddish rocks and greenery","Maciços rochosos avermelhados cobertos de vegetação","Reddish rock massifs covered in greenery"),
 ("BRAND","Globo terrestre centrado em África","Globe centred on Africa","Planeta Terra com África visível","Planet Earth with Africa visible"),
 ("MOUNTAIN","Falésias ao pôr do sol","Cliffs at sunset","Falésias e vale ao pôr do sol","Cliffs and valley at sunset"),
 ("WILDLIFE","Elefante e zebras","Elephant and zebras","Elefante com zebras junto a vegetação","Elephant with zebras beside vegetation"),
 ("URBAN","Marginal ao pôr do sol","Waterfront at sunset","Marginal com palmeiras ao pôr do sol","Waterfront promenade with palms at sunset"),
 ("MOUNTAIN","Grande rocha de granito","Large granite rock","Grande rocha arredondada sobre a vegetação","Large rounded rock above vegetation"),
 ("EXPERIENCE","Safari em camião","Safari truck","Visitantes num camião de safari com bandeira","Visitors on a safari truck with a flag"),
 ("MOUNTAIN","Escarpa com nevoeiro","Escarpment with fog","Escarpa de planalto com nevoeiro no vale","Plateau escarpment with fog in the valley"),
 ("WATERFALL","Visitantes junto a cascatas","Visitors by the falls","Turistas a fotografar cascatas","Tourists photographing waterfalls"),
 ("WATERFALL","Fotógrafo junto a uma cascata","Photographer by a waterfall","Pessoa a fotografar uma queda de água de perto","Person photographing a waterfall up close"),
 ("WATERFALL","Miradouro de cascata","Waterfall viewpoint","Visitantes e guia a observar uma cascata","Visitors and guide watching a waterfall"),
 ("WATERFALL","Cascata e rio","Waterfall and river","Cascata e rio entre vegetação","Waterfall and river among vegetation"),
 ("MOUNTAIN","Falésias sobre cidade","Cliffs above a town","Vista aérea de falésias sobre uma povoação","Aerial view of cliffs above a settlement"),
 ("MOUNTAIN","Maciço de rochas e savana","Rock massif and savanna","Rochas monumentais sobre savana","Monumental rocks above savanna"),
 ("PEOPLE","Equipa de filmagem","Film crew at work","Operador de câmara a filmar numa esplanada","Camera operator filming at a café terrace"),
 ("CULTURE","Dançarinos com trajes tradicionais","Dancers in traditional costume","Dançarinos com trajes e toucados tradicionais","Dancers with traditional costumes and headdresses"),
 ("WATERFALL","Cascata com arco-íris","Waterfall with rainbow","Cascata larga com arco-íris e miradouro","Wide waterfall with rainbow and viewing platform"),
 ("COAST","Costa de falésias e praia","Cliff coast and beach","Praia com falésias vermelhas e mar turquesa","Beach with red cliffs and turquoise sea"),
 ("COAST","Praia com palmeiras","Palm-fringed beach","Praia com palmeiras e águas turquesa","Palm-fringed beach with turquoise water"),
 ("DESERT","Deserto junto ao oceano","Desert meeting the ocean","Duna enorme junto ao oceano com veículo na praia","Huge dune beside the ocean with a vehicle on the beach"),
]

def run(*a): subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def probe(path):
    import json as j
    o = subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height,r_frame_rate,duration,codec_name","-of","json",path])
    return j.loads(o)["streams"][0]
def ratio(w,h):
    from math import gcd
    g=gcd(w,h); return f"{w//g}:{h//g}"

manifest = {"generatedAt": TODAY, "videos": [], "images": []}
base = dict(
  country="AO", province=None, municipality=None, destination=None, locationStatus="unconfirmed",
  source=None, author=None, copyrightOwner=None, language=None,
  usage="Autorizado pelo proprietário do projeto para uso livre (2026-12-09). Fonte e licença originais por verificar.",
  rights="owner-authorised-source-unverified", approval="draft", publication="internal-preview", version=1, uploadDate=TODAY)

# ---------- VIDEOS ----------
os.makedirs(f"{PUB}/videos", exist_ok=True)
for name,cat,seq,prov,tpt,ten,dpt,den,apt,aen,hint in VIDEOS:
    aid=f"DA-ANGOLA-{cat}-AI-VIDEO-{seq}-V01"; src=f"{ORIG}/videos/{name}"; out=f"{PUB}/videos/{aid}"
    os.makedirs(out, exist_ok=True); s=probe(src); w,h=s["width"],s["height"]
    # desktop: no upscaling; audio stripped (decorative ambient video, muted by design)
    run("ffmpeg","-y","-i",src,"-an","-c:v","libx264","-crf","24","-preset","slow","-pix_fmt","yuv420p","-movflags","+faststart",f"{out}/desktop.mp4")
    run("ffmpeg","-y","-i",src,"-an","-c:v","libvpx-vp9","-crf","36","-b:v","0","-row-mt","1",f"{out}/desktop.webm")
    # mobile: centre 9:16 crop, 360x640
    cw=int(h*9/16)//2*2
    run("ffmpeg","-y","-i",src,"-an","-vf",f"crop={cw}:{h},scale=360:640:flags=lanczos","-c:v","libx264","-crf","26","-preset","slow","-pix_fmt","yuv420p","-movflags","+faststart",f"{out}/mobile.mp4")
    run("ffmpeg","-y","-ss","1","-i",src,"-frames:v","1","-q:v","3",f"{out}/poster.jpg")
    sz=lambda f: os.path.getsize(f"{out}/{f}")
    manifest["videos"].append({**base,"id":aid,"originalFile":name,"type":"video","category":cat,
      "title":{"pt":tpt,"en":ten},"description":{"pt":dpt,"en":den},"alt":{"pt":apt,"en":aen},
      "tags":[cat.lower(),"ai-generated","angola"],
      "provenance":"ai-generated","ai":{"provider":prov,"model":None,"prompt":None,"referenceAssets":[],"humanApproval":False,"commercialUse":None,"visibleWatermark": prov=="Lumina","editing":["audio-stripped","re-encoded","poster-extracted"]},
      "reviewNote":hint,
      "technical":{"originalResolution":f"{w}x{h}","aspectRatio":ratio(w,h),"durationSec":round(float(s["duration"]),2),"fps":24,"originalCodec":s["codec_name"],
        "lowResolutionForFullscreen": w<1280},
      "sources":{"desktop":[{"src":f"/media/videos/{aid}/desktop.webm","type":"video/webm","bytes":sz("desktop.webm")},{"src":f"/media/videos/{aid}/desktop.mp4","type":"video/mp4","bytes":sz("desktop.mp4")}],
                 "mobile":[{"src":f"/media/videos/{aid}/mobile.mp4","type":"video/mp4","bytes":sz("mobile.mp4")}],
                 "poster":f"/media/videos/{aid}/poster.jpg"}})

# ---------- IMAGES ----------
os.makedirs(f"{PUB}/images", exist_ok=True)
files = sorted(os.listdir(f"{ORIG}/images")); counters={}
assert len(files)==len(IMAGES), (len(files),len(IMAGES))
for f,(cat,tpt,ten,apt,aen) in zip(files,IMAGES):
    counters[cat]=counters.get(cat,0)+1; seq=f"{counters[cat]:03d}"
    aid=f"DA-ANGOLA-{cat}-PHOTO-{seq}-V01"; im=Image.open(f"{ORIG}/images/{f}").convert("RGB"); W,H=im.size
    variants=[]
    for tw in (480,960,1600,2400):
        if tw>W and tw!=480: continue
        w2=min(tw,W); h2=round(H*w2/W); r=im.resize((w2,h2),Image.LANCZOS) if w2!=W else im
        p=f"{aid}-{w2}.webp"; r.save(f"{PUB}/images/{p}","WEBP",quality=78,method=6)
        variants.append({"w":w2,"h":h2,"src":f"/media/images/{p}","bytes":os.path.getsize(f"{PUB}/images/{p}")})
    tiny=im.copy(); tiny.thumbnail((16,16)); b=io.BytesIO(); tiny.save(b,"WEBP",quality=40)
    manifest["images"].append({**base,"id":aid,"originalFile":f,"type":"image","category":cat,
      "title":{"pt":tpt,"en":ten},"description":{"pt":apt+".","en":aen+"."},"alt":{"pt":apt,"en":aen},
      "tags":[cat.lower(),"angola"],"provenance":"unknown","ai":None,"reviewNote":"Origem (fotografia/IA) e local por confirmar.",
      "technical":{"originalResolution":f"{W}x{H}","aspectRatio":ratio(W,H),"width":W,"height":H,"originalBytes":os.path.getsize(f"{ORIG}/images/{f}"),"lowResolution":W<1000},
      "variants":variants,"blur":"data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()})

PEOPLE_CATS={"CULTURE","PEOPLE","EXPERIENCE"}
for a in manifest["images"]:
    if a["category"] in PEOPLE_CATS: a["reviewNote"]="Mostra pessoas identificáveis (possivelmente menores). Consentimento/autorização de imagem por confirmar antes de publicar; considerar substituir."
json.dump(manifest,open(f"{ROOT}/src/data/media-manifest.json","w"),ensure_ascii=False,indent=1)
with open(f"{ROOT}/docs/MEDIA-MANIFEST.csv","w",newline="",encoding="utf-8") as fh:
    wr=csv.writer(fh); wr.writerow(["id","type","category","title_pt","provenance","resolution","aspect","duration","province","locationStatus","rights","approval","publication","originalFile"])
    for a in manifest["videos"]+manifest["images"]:
        wr.writerow([a["id"],a["type"],a["category"],a["title"]["pt"],a["provenance"],a["technical"]["originalResolution"],a["technical"]["aspectRatio"],a["technical"].get("durationSec",""),a["province"] or "",a["locationStatus"],a["rights"],a["approval"],a["publication"],a["originalFile"]])
print("videos",len(manifest["videos"]),"images",len(manifest["images"]))
