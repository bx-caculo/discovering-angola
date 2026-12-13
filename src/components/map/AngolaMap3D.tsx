"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { bounds, project, provinces } from "@/lib/geo";

interface Props { selectedId: string | null; onSelect: (id: string | null) => void; onHover: (id: string | null) => void; reduced: boolean; onFail: () => void }
interface Entry { id: string; group: THREE.Group; meshes: THREE.Mesh[]; mat: THREE.MeshStandardMaterial; z: number; target: number; appear: number; delay: number }

const BASE = new THREE.Color("#0B2922"), HOVER = new THREE.Color("#00A98B"), SELECTED = new THREE.Color("#62C8F0");

/** Extruded provinces with on-demand rendering (loop only runs while something animates), full GPU cleanup. */
export default function AngolaMap3D({ selectedId, onSelect, onHover, reduced, onFail }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ select: (id: string | null) => void } | null>(null);
  const cb = useRef({ onSelect, onHover, onFail });
  cb.current = { onSelect, onHover, onFail };

  useEffect(() => {
    const el = host.current; if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
    catch { cb.current.onFail(); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y";
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-6, -9, 14); scene.add(sun);

    const world = new THREE.Group(); scene.add(world);
    const cx = bounds.w / 2, cy = bounds.h / 2;
    const entries: Entry[] = []; const pickables: THREE.Mesh[] = [];
    const DEPTH = 0.35;
    provinces.forEach((p, i) => {
      const group = new THREE.Group(); const meshes: THREE.Mesh[] = [];
      const mat = new THREE.MeshStandardMaterial({ color: BASE.clone(), roughness: 0.75, metalness: 0.1 });
      const lineMat = new THREE.LineBasicMaterial({ color: 0x00d6b0, transparent: true, opacity: 0.65 });
      for (const poly of p.polygons) {
        const pts = (ring: number[][]) => ring.map(([lon, lat]) => { const [x, y] = project(lon, lat); return new THREE.Vector2(x - bounds.minX - cx, y - bounds.minY - cy); });
        const shape = new THREE.Shape(pts(poly[0]));
        for (const h of poly.slice(1)) shape.holes.push(new THREE.Path(pts(h)));
        const geo = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false });
        const mesh = new THREE.Mesh(geo, mat); mesh.userData.id = p.id; group.add(mesh); meshes.push(mesh); pickables.push(mesh);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), lineMat); group.add(edges);
      }
      world.add(group);
      entries.push({ id: p.id, group, meshes, mat, z: 0, target: 0, appear: reduced ? 1 : 0, delay: i * 70 });
      if (reduced) group.scale.z = 1; else group.scale.z = 0.001;
    });
    const byId = new Map(entries.map((e) => [e.id, e]));

    let hovered: string | null = null, selected: string | null = null;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const retarget = () => { for (const e of entries) e.target = e.id === selected ? 0.55 : e.id === hovered ? 0.25 : 0; };

    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const d = Math.max(22, 17 / (0.63 * camera.aspect));
      camera.position.set(0, -0.62 * d, 0.78 * d); camera.up.set(0, 0, 1); camera.lookAt(0, -0.4, 0); camera.updateProjectionMatrix(); kick();
    };

    let raf = 0, start = performance.now(), disposed = false;
    const frame = (now: number) => {
      raf = 0; if (disposed) return; let busy = false;
      for (const e of entries) {
        if (e.appear < 1) { const t = Math.max(0, (now - start - e.delay) / 900); e.appear = Math.min(1, t); const k = 1 - Math.pow(1 - e.appear, 3); e.group.scale.z = Math.max(0.001, k); busy = true; }
        const dz = e.target - e.z; if (Math.abs(dz) > 0.001) { e.z += dz * 0.18; busy = true; } else e.z = e.target;
        e.group.position.z = e.z;
        const goal = e.id === selected ? SELECTED : e.id === hovered ? HOVER : BASE;
        if (e.mat.color.getHex() !== goal.getHex()) { e.mat.color.lerp(goal, 0.2); busy = true; }
      }
      tilt.x += (tilt.tx - tilt.x) * 0.08; tilt.y += (tilt.ty - tilt.y) * 0.08;
      if (Math.abs(tilt.tx - tilt.x) > 0.0005 || Math.abs(tilt.ty - tilt.y) > 0.0005) busy = true;
      world.rotation.z = tilt.x; world.rotation.x = tilt.y;
      renderer.render(scene, camera); if (busy) raf = requestAnimationFrame(frame);
    };
    function kick() { if (!raf && !disposed) raf = requestAnimationFrame(frame); }

    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const pick = (ev: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(pickables, false)[0]; return (hit?.object.userData.id as string | undefined) ?? null;
    };
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let down: { x: number; y: number } | null = null;
    const onMove = (ev: PointerEvent) => {
      if (!fine) return; const id = pick(ev); if (id !== hovered) { hovered = id; retarget(); cb.current.onHover(id); renderer.domElement.style.cursor = id ? "pointer" : "default"; }
      if (!reduced) { const r = renderer.domElement.getBoundingClientRect(); tilt.tx = ((ev.clientX - r.left) / r.width - 0.5) * 0.14; tilt.ty = -((ev.clientY - r.top) / r.height - 0.5) * 0.08; }
      kick();
    };
    const onLeave = () => { hovered = null; tilt.tx = tilt.ty = 0; retarget(); cb.current.onHover(null); kick(); };
    const onDown = (ev: PointerEvent) => { down = { x: ev.clientX, y: ev.clientY }; };
    const onUp = (ev: PointerEvent) => {
      if (!down || Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 6) { down = null; return; } down = null;
      const id = pick(ev); cb.current.onSelect(id && id === selected ? null : id);
    };
    const c = renderer.domElement;
    c.addEventListener("pointermove", onMove); c.addEventListener("pointerleave", onLeave); c.addEventListener("pointerdown", onDown); c.addEventListener("pointerup", onUp);
    const lost = (e: Event) => { e.preventDefault(); cb.current.onFail(); }; c.addEventListener("webglcontextlost", lost);
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    api.current = { select: (id) => { selected = id; retarget(); kick(); } };
    kick();

    return () => {
      disposed = true; cancelAnimationFrame(raf); ro.disconnect();
      c.removeEventListener("pointermove", onMove); c.removeEventListener("pointerleave", onLeave); c.removeEventListener("pointerdown", onDown); c.removeEventListener("pointerup", onUp); c.removeEventListener("webglcontextlost", lost);
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); });
      for (const e of byId.values()) { e.mat.dispose(); }
      scene.traverse((o) => { const l = o as THREE.LineSegments; if ((l as THREE.LineSegments).isLineSegments) (l.material as THREE.Material).dispose(); });
      renderer.dispose(); renderer.forceContextLoss(); c.remove(); api.current = null;
    };
  }, [reduced]);

  useEffect(() => { api.current?.select(selectedId); }, [selectedId]);

  return <div ref={host} className="h-full w-full" />;
}
