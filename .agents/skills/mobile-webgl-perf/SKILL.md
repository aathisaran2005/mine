---
name: mobile-webgl-perf
description: Optimizes WebGL rendering for mobile browsers to prevent lag, heating, and memory crashes. Trigger on Canvas setup, texture loading, lighting, or particle counts.
---

# Mobile WebGL Performance Rules

- Cap Canvas pixel ratio: `dpr={[1, 1.5]}` and `gl={{ antialias: true, powerPreference: "high-performance" }}`.
- Enforce WebP photo assets under 150KB each and max 768px on the longest side to stay safely within mobile GPU VRAM limits; reuse shared frame/backplane geometries and materials across all 33 cards instead of creating 33 duplicates.
- Avoid real-time shadow maps (`castShadow`/`receiveShadow`) and heavy multi-pass bloom on mobile; simulate glow using soft radial sprite textures or emissive tints.
- Detect narrow viewports (width under 768px) and cut starfield and firework particle counts by 40–50%.
- Call `.dispose()` on any manually created geometries, materials, or textures inside `useEffect` cleanup.
