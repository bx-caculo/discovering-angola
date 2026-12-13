import manifestJson from "@/data/media-manifest.json";

export type Locale = "pt" | "en";
export type Bilingual = Record<Locale, string>;
export type Provenance = "documentary" | "ai-generated" | "ai-enhanced" | "unknown";

export interface VideoSource { src: string; type: string; bytes: number }
export interface VideoAsset {
  id: string; type: "video"; category: string; provenance: Provenance;
  title: Bilingual; description: Bilingual; alt: Bilingual; tags: string[];
  locationStatus: "unconfirmed" | "confirmed"; province: string | null;
  rights: string; approval: string; publication: string; reviewNote: string | null;
  technical: { originalResolution: string; aspectRatio: string; durationSec: number; lowResolutionForFullscreen: boolean };
  sources: { desktop: VideoSource[]; mobile: VideoSource[]; poster: string };
}
export interface ImageVariant { w: number; h: number; src: string; bytes: number }
export interface ImageAsset {
  id: string; type: "image"; category: string; provenance: Provenance;
  title: Bilingual; description: Bilingual; alt: Bilingual; tags: string[];
  locationStatus: "unconfirmed" | "confirmed"; province: string | null;
  rights: string; approval: string; publication: string; reviewNote: string | null;
  technical: { originalResolution: string; aspectRatio: string; width: number; height: number; lowResolution: boolean };
  variants: ImageVariant[]; blur: string;
}
interface Manifest { generatedAt: string; videos: VideoAsset[]; images: ImageAsset[] }

const manifest = manifestJson as unknown as Manifest;
export const videos = manifest.videos;
export const images = manifest.images;
export const manifestDate = manifest.generatedAt;

const vMap = new Map(videos.map((v) => [v.id, v]));
const iMap = new Map(images.map((i) => [i.id, i]));

/** Never returns an imaginary asset: unknown ids resolve to undefined and callers must handle it. */
export const getVideo = (id: string) => vMap.get(id);
export const getImage = (id: string) => iMap.get(id);

export const imageSrcSet = (a: ImageAsset) => a.variants.map((v) => `${v.src} ${v.w}w`).join(", ");

/** Stable ids used by the storyboard. Verified to exist by `npm run media:validate`. */
export const MEDIA = {
  heroVideo: "DA-ANGOLA-WATERFALL-AI-VIDEO-001-V01",
  horizonDesertVideo: "DA-ANGOLA-DESERT-AI-VIDEO-001-V01",
  experiences: {
    nature: "DA-ANGOLA-MOUNTAIN-PHOTO-006-V01",
    adventure: "DA-ANGOLA-EXPERIENCE-PHOTO-001-V01",
    culture: "DA-ANGOLA-CULTURE-PHOTO-002-V01",
    gastronomy: "DA-ANGOLA-GASTRONOMY-PHOTO-001-V01",
    beaches: "DA-ANGOLA-COAST-PHOTO-003-V01",
    wildlife: "DA-ANGOLA-WILDLIFE-PHOTO-001-V01",
  },
  hospitality: {
    hotels: "DA-ANGOLA-HOSPITALITY-PHOTO-001-V01",
    lodging: "DA-ANGOLA-HOSPITALITY-PHOTO-002-V01",
    restaurants: "DA-ANGOLA-GASTRONOMY-PHOTO-001-V01",
    operators: "DA-ANGOLA-EXPERIENCE-PHOTO-001-V01",
    guides: "DA-ANGOLA-WATERFALL-PHOTO-003-V01",
  },
  storyFilms: [
    "DA-ANGOLA-WATERFALL-AI-VIDEO-001-V01", "DA-ANGOLA-DESERT-AI-VIDEO-001-V01", "DA-ANGOLA-URBAN-AI-VIDEO-001-V01", "DA-ANGOLA-COAST-AI-VIDEO-001-V01",
    "DA-ANGOLA-MOUNTAIN-AI-VIDEO-001-V01", "DA-ANGOLA-COAST-AI-VIDEO-002-V01", "DA-ANGOLA-MOUNTAIN-AI-VIDEO-002-V01", "DA-ANGOLA-WATERFALL-AI-VIDEO-002-V01",
  ],
  culture: ["DA-ANGOLA-CULTURE-PHOTO-001-V01", "DA-ANGOLA-CULTURE-PHOTO-002-V01", "DA-ANGOLA-CULTURE-PHOTO-003-V01", "DA-ANGOLA-EXPERIENCE-PHOTO-001-V01"],
  journeyVideo: "DA-ANGOLA-COAST-AI-VIDEO-001-V01",
  beauty: {
    mountains: "DA-ANGOLA-MOUNTAIN-PHOTO-001-V01",
    waterfalls: "DA-ANGOLA-WATERFALL-AI-VIDEO-002-V01",
    desert: "DA-ANGOLA-DESERT-PHOTO-001-V01",
    coast: "DA-ANGOLA-COAST-PHOTO-002-V01",
    heritage: "DA-ANGOLA-MOUNTAIN-AI-VIDEO-001-V01",
  },
} as const;
