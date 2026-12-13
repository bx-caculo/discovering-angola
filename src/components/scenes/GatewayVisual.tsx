"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import dots from "@/data/angola-dots.json";

interface Props { progress: { current: number }; reduced: boolean; failed: boolean; onFail: () => void; label: string }

const N = dots.pts.length / 3;
const seed = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };

const VERT = /* glsl */ `
attribute float aEdge; attribute float aSeed; attribute float aNorm;
uniform float uTime, uProgress, uSize, uPR, uAnim;
varying float vAlpha; varying vec3 vColor;
void main(){
  float thr = (1.0 - aNorm) * 0.82 + aSeed * 0.14;
  float vis = smoothstep(thr, thr + 0.06, uProgress);
  vec3 p = position;
  p.z += (1.0 - vis) * 3.0 + sin(uTime * 0.9 + position.x * 1.7 + position.y * 1.3) * 0.12 * uAnim * vis;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float pulse = 1.0 + 0.25 * sin(uTime * 1.4 + aSeed * 40.0) * uAnim;
  float base = aEdge > 0.5 ? 1.55 : 1.0;
  gl_PointSize = uSize * uPR * base * pulse * vis * (28.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
  vec3 teal = vec3(0.0, 0.839, 0.69); vec3 blue = vec3(0.384, 0.784, 0.941); vec3 gold = vec3(0.788, 0.651, 0.42);
  vColor = mix(teal, blue, aNorm * 0.8);
  if (aSeed > 0.985) vColor = gold;
  vAlpha = (aEdge > 0.5 ? 1.0 : 0.62) * vis;
}`;
const FRAG = /* glsl */ `
varying float vAlpha; varying vec3 vColor;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d) * vAlpha; if (a < 0.01) discard; gl_FragColor = vec4(vColor, a); }`;

/** Angola as a field of luminous points. Reveals north→south with scroll progress; idle shimmer only while visible and motion allowed. */
export default function GatewayVisual({ progress, reduced, failed, onFail, label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const geo = useMemo(() => {
    const pos = new Float32Array(N * 3), edge = new Float32Array(N), sd = new Float32Array(N), norm = new Float32Array(N);
    const span = dots.yMax - dots.yMin;
    for (let i = 0; i < N; i++) {
      pos[i * 3] = dots.pts[i * 3] * dots.step; pos[i * 3 + 1] = dots.pts[i * 3 + 1] * dots.step;
      edge[i] = dots.pts[i * 3 + 2]; sd[i] = seed(i); norm[i] = (dots.pts[i * 3 + 1] - dots.yMin) / span;
    }
    return { pos, edge, sd, norm };
  }, []);

  useEffect(() => {
    const el = host.current; if (!el || failed) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" }); } catch { onFail(); return; }
    const pr = Math.min(window.devicePixelRatio, 2); renderer.setPixelRatio(pr);
    el.appendChild(renderer.domElement); renderer.domElement.style.cssText = "display:block;width:100%;height:100%"; renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(geo.pos, 3)); g.setAttribute("aEdge", new THREE.BufferAttribute(geo.edge, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(geo.sd, 1)); g.setAttribute("aNorm", new THREE.BufferAttribute(geo.norm, 1));
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uProgress: { value: reduced ? 1 : 0 }, uSize: { value: 3.4 }, uPR: { value: pr }, uAnim: { value: reduced ? 0 : 1 } } });
    const points = new THREE.Points(g, mat); points.frustumCulled = false;
    const group = new THREE.Group(); group.add(points); scene.add(group);

    let w = 1, h = 1;
    const halfH = ((dots.yMax - dots.yMin) * dots.step) / 2 + 0.6;
    const resize = () => {
      w = el.clientWidth || 1; h = el.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h;
      const t = Math.tan((camera.fov * Math.PI) / 360); const d = Math.max(halfH / t, (halfH * 0.95) / (t * camera.aspect));
      camera.position.set(0, 0, d * 1.04); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); draw();
    };
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0, visible = false, disposed = false;
    const draw = () => { mat.uniforms.uProgress.value = reduced ? 1 : progress.current; renderer.render(scene, camera); };
    const frame = (now: number) => {
      raf = 0; if (disposed || !visible || reduced || document.hidden) return;
      mat.uniforms.uTime.value = now / 1000;
      tilt.x += (tilt.tx - tilt.x) * 0.06; tilt.y += (tilt.ty - tilt.y) * 0.06; group.rotation.y = tilt.x; group.rotation.x = tilt.y;
      draw(); raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && visible && !reduced) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); else cancelAnimationFrame(raf), (raf = 0); }, { threshold: 0.01 });
    io.observe(el);
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const move = (ev: PointerEvent) => { const r = el.getBoundingClientRect(); tilt.tx = ((ev.clientX - r.left) / r.width - 0.5) * 0.5; tilt.ty = ((ev.clientY - r.top) / r.height - 0.5) * 0.3; };
    if (fine && !reduced) window.addEventListener("pointermove", move, { passive: true });
    const vis = () => { if (!document.hidden) kick(); }; document.addEventListener("visibilitychange", vis);
    const lost = (e: Event) => { e.preventDefault(); onFail(); }; renderer.domElement.addEventListener("webglcontextlost", lost);
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    return () => {
      disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("pointermove", move); renderer.domElement.removeEventListener("webglcontextlost", lost);
      g.dispose(); mat.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [geo, reduced, failed, onFail, progress]);

  const svg = useMemo(() => {
    if (!failed) return null;
    const xs: number[] = [], ys: number[] = []; let inner = "", edge = "";
    for (let i = 0; i < N; i++) { const x = dots.pts[i * 3] * dots.step, y = -dots.pts[i * 3 + 1] * dots.step; xs.push(x); ys.push(y); const s = `M${x.toFixed(2)} ${y.toFixed(2)}h0`; if (dots.pts[i * 3 + 2]) edge += s; else inner += s; }
    const minX = Math.min(...xs) - 0.5, minY = Math.min(...ys) - 0.5, W = Math.max(...xs) - minX + 0.5, H = Math.max(...ys) - minY + 0.5;
    return { vb: `${minX} ${minY} ${W} ${H}`, inner, edge };
  }, [failed]);

  if (failed && svg) return (
    <svg role="img" aria-label={label} viewBox={svg.vb} className="h-full w-full">
      <path d={svg.inner} stroke="#00D6B0" strokeOpacity={0.55} strokeWidth={0.09} strokeLinecap="round" fill="none" />
      <path d={svg.edge} stroke="#62C8F0" strokeWidth={0.14} strokeLinecap="round" fill="none" />
    </svg>
  );
  return <div ref={host} role="img" aria-label={label} className="h-full w-full" />;
}
