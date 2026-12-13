import data from "@/data/angola-provinces.json";

export interface Province { id: string; name: string; center: [number, number]; splitInto2024: string[] | null; polygons: number[][][][] }
export const provinces = data.provinces as unknown as Province[];
export const geoMeta = data.meta;

/** Equirectangular projection scaled by cos(lat0). Output units ≈ degrees; +y = north. */
const LON0 = 17.5, LAT0 = -11.2, K = Math.cos((LAT0 * Math.PI) / 180);
export const project = (lon: number, lat: number): [number, number] => [(lon - LON0) * K, lat - LAT0];

export const bounds = (() => {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of provinces) for (const poly of p.polygons) for (const [lon, lat] of poly[0]) {
    const [x, y] = project(lon, lat); minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
})();

export const svgPath = (p: Province) =>
  p.polygons.map((poly) => poly.map((ring) => ring.map(([lon, lat], i) => { const [x, y] = project(lon, lat); return `${i ? "L" : "M"}${(x - bounds.minX).toFixed(3)} ${(bounds.maxY - y).toFixed(3)}`; }).join("") + "Z").join("")).join("");
