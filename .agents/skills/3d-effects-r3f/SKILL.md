---
name: 3d-effects-r3f
description: Guides React Three Fiber and Drei 3D scenes, interactive photo gallery, camera motion, and fireworks. Trigger when editing Canvas, meshes, or 3D animations.
---

# 3D Effects (React Three Fiber) Rules

- Use `@react-three/drei` primitives (`Stars`, `Float`, `Sparkles`, `Image`, `Text`) before writing custom GLSL shaders.
- **Photo gallery:** Arrange 33 memory frames in a 3D multi-turn spiral (helix) or staggered multi-tier curved cylinder so frames never overlap, with smooth spin + vertical glide, and tap-to-zoom + 180-deg Y-axis flip to reveal the back-side note.
- **Fireworks:** Build tap-to-burst 3D fireworks using `InstancedMesh` or a single pooled `BufferGeometry` particle array—never mount individual React components per spark.
- **Smooth motion:** Use `THREE.MathUtils.damp` inside `useFrame` and clamp `delta` with `Math.min(delta, 0.05)` to avoid jumps after tab switches.
- Keep scene transitions continuous via scroll/swipe progress rather than abrupt page reloads.
