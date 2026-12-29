---
name: clean-ui-design
description: Defines dark-theme palette, typography, and mobile-first UI rules. Trigger when designing or styling overlays, passcode screen, wish cards, or buttons.
---

# Clean UI Design Rules

- **Palette:** Midnight sky base (`#070913`), subtle glass panels (`rgba(255,255,255,0.06)` + `backdrop-blur-md`), warm gold accents (`#E6C27A`), soft off-white text (`#F5F2EB`). Avoid neon or saturated gradients.
- **Typography:** Pair one editorial serif (Playfair Display or Cormorant Garamond) for headings/dates with one clean sans-serif (Inter) for notes and controls.
- **Zero AI clichés:** Never use typewriter text animations, blinking status dots, bouncing heart icons, or fake progress bars. Use gentle opacity fades (`duration-700`) and subtle Y-axis glides.
- **Mobile-first ergonomics:** Minimum `44px x 44px` touch targets, `env(safe-area-inset-*)` padding for notched phones, and minimum 4.5:1 text contrast over 3D scenes.
- Keep UI chrome minimal so the 3D scene remains the hero.
