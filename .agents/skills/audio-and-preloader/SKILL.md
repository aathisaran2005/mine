---
name: audio-and-preloader
description: Handles mobile audio autoplay restrictions, volume fade-in, mute toggle, and asset preloading. Trigger when building the entry gate, audio hook, or loader.
---

# Audio & Preloader Rules

- **Autoplay compliance:** Never trigger `audio.play()` on page load. Create and start playback strictly inside the passcode "Unlock" click/tap handler so iOS Safari and Android Chrome permit audio.
- Use one compressed loopable MP3/OGG under 1MB; smoothly ramp volume from `0` to `0.35` over 2 seconds on start.
- Render a subtle top-right mute/unmute icon button with `aria-label` across all scenes.
- **Real preloader:** Track 3D asset progress via Drei's `useProgress` hook and hold the 3D scene behind a clean percentage bar until all photo textures finish loading.
