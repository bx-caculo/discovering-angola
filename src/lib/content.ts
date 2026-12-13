import partnersJson from "@/data/partners.json";
import storiesJson from "@/data/stories.json";
import peopleJson from "@/data/people.json";
import type { Bilingual } from "@/lib/media";

/** Verified-content model. A record is only ever rendered if `isPublishable` passes — unverified data cannot leak to the UI. */
export type VerificationStatus = "draft" | "in-review" | "verified";
export interface Verification { status: VerificationStatus; verifiedBy?: string; verifiedAt?: string; sources: string[] }

export type PartnerKind = "hotel" | "resort" | "guesthouse" | "restaurant" | "tour-operator" | "travel-agency" | "guide";
export interface Partner {
  id: string; kind: PartnerKind; name: string; provinceId: string | null; summary: Bilingual; website?: string; imageId?: string;
  rights: { imagesCleared: boolean }; verification: Verification;
}
export interface Story {
  id: string; title: Bilingual; summary: Bilingual; creator: { name: string; url?: string }; videoId?: string; imageId?: string;
  rights: { cleared: boolean; license: string }; verification: Verification;
}

export interface Person {
  id: string; name: string; role: Bilingual; provinceId: string | null; quote?: Bilingual; imageId?: string;
  consent: { given: boolean; scope: string; recordedAt: string }; verification: Verification;
}

export const isPublishable = (r: { verification: Verification }) =>
  r.verification.status === "verified" && r.verification.sources.length > 0 && Boolean(r.verification.verifiedBy) && Boolean(r.verification.verifiedAt);

export const partners = (partnersJson as unknown as Partner[]).filter(isPublishable);
export const stories = (storiesJson as unknown as Story[]).filter((s) => isPublishable(s) && s.rights.cleared);
export const people = (peopleJson as unknown as Person[]).filter((p) => isPublishable(p) && p.consent.given && Boolean(p.consent.recordedAt));
export const counts = { partnersTotal: (partnersJson as unknown[]).length, storiesTotal: (storiesJson as unknown[]).length };
