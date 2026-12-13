import type { Metadata } from "next";
import { GalleryView } from "@/components/gallery/GalleryView";
export const metadata: Metadata = { title: "Galeria — Discovering Angola" };
export default function Page() { return <GalleryView />; }
