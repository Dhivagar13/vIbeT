# vIbeT Product Design System

> **Design system extracted from the vIbeT mobile codebase** — an educational platform app with role-based experiences (admin, faculty, student).

---

## Brand Understanding

**vIbeT** is a campus-focused educational application. The name stylization (vIbeT) suggests a modern, tech-forward brand with emphasis on "vibe" — community, atmosphere, connection. The product serves three distinct roles:

- **Admin** — Full platform oversight (primary brand color)
- **Faculty/Staff** — Course management, campus operations (success green)
- **Student** — Learning, campus life, social features (info blue)

The visual language blends **three modern material effects**:
1. **Glassmorphism** — Translucent surfaces with blur, used for tab bars, cards, overlays
2. **Liquid Glass** — Deeper blur with gradient sheen, for featured/immersive surfaces
3. **Neumorphism** — Soft raised/pressed/inset states, for buttons, chips, interactive elements

This trio creates a layered, tactile depth system rather than flat material design.

**Primary brand color**: Magenta `#E400C4` (light) / `#F472B6` (dark) — bold, energetic, distinctive from typical education blues.
**Accent**: Purple `#7C3AED` / `#C084FC` — complementary, used for secondary actions.
**Backgrounds**: Not solid — subtle animated gradients (aurora) provide depth behind glass surfaces.

---

## Sources Consulted

| File | Purpose | Lines |
|------|---------|-------|
| `mobile/components/theme.ts` | Primary token source: colors (light/dark), spacing, radius, typography, shadows, neumorphic shadows, role colors | 199 |
| `mobile/app/(tabs)/_layout.tsx` | Tab bar glassmorphism implementation, icon set (Ionicons), role-gated tabs | 109 |
| `mobile/app/_layout.tsx` | Root theme provider, auth gate, screen gradient backgrounds, stack navigation | 101 |
| `mobile/components/GlassCard.tsx` | Glassmorphism card component with BlurView | 60 |
| `mobile/components/LiquidGlassView.tsx` | Liquid glass with blur + gradient sheen | 61 |
| `mobile/components/NeumorphicView.tsx` | Neumorphic raised/pressed/inset variants | 61 |
| `mobile/components/ui.tsx` | Core primitives: Button, Input, Card, Screen | 242 |
| `mobile/components/Badge.tsx` | Status/badge component | 33 |
| `mobile/components/Chip.tsx` | Selectable chip with neumorphic states | 43 |
| `mobile/components/Avatar.tsx` | User avatar with fallback initials | 48 |
| `mobile/components/SegmentedControl.tsx` | Segmented control with active/inactive states | 63 |
| `mobile/components/SearchBar.tsx` | Search input with icon | 52 |
| `mobile/components/SkeletonLoader.tsx` | Animated skeleton placeholders | 60 |
| `mobile/components/SectionHeader.tsx` | Section title with optional action | 27 |
| `mobile/components/ListItem.tsx` | List row with avatar, title, subtitle, chevron | 58 |
| `mobile/components/EmptyState.tsx` | Empty state with icon, title, message, action | 48 |
| `mobile/components/OfflineBanner.tsx` | Offline indicator banner | 34 |
| `mobile/assets/icon.png` | App icon (393KB) | — |
| `mobile/assets/android-icon-foreground.png` | Adaptive icon foreground | — |
| `mobile/assets/android-icon-background.png` | Adaptive icon background | — |
| `mobile/assets/android-icon-monochrome.png` | Monochrome adaptive icon | — |
| `mobile/assets/favicon.png` | Web favicon | — |
| `mobile/assets/splash-icon.png` | Splash screen icon | — |
| `mobile/app.json` | Expo config: name, scheme, adaptive icon config | 33 |

---

## Folder Index

```
opendesign/design-systems/vibet-product/
├── README.md                          # This file
├── SKILL.md                           # Portable skill marker
├── tokens/
│   └── colors_and_type.css            # Canonical tokens (raw + semantic)
├── fonts/                             # (Empty — system fonts only)
├── assets/
│   └── logos/                         # App icon, adaptive icons, favicon, splash
├── brand/
│   ├── voice-and-tone.md              # Writing guidelines
│   └── style-notes.md                 # Visual foundations
└── ui-kit-product/
    ├── components/                    # Token-driven component recreations
    │   ├── GlassCard.jsx
    │   ├── LiquidGlassView.jsx
    │   ├── NeumorphicView.jsx
    │   ├── Button.jsx
    │   ├── Input.jsx
    │   ├── Card.jsx
    │   ├── Screen.jsx
    │   ├── Badge.jsx
    │   ├── Chip.jsx
    │   ├── Avatar.jsx
    │   ├── SegmentedControl.jsx
    │   ├── SearchBar.jsx
    │   ├── SkeletonLoader.jsx
    │   ├── SectionHeader.jsx
    │   ├── ListItem.jsx
    │   ├── EmptyState.jsx
    │   └── OfflineBanner.jsx
    └── index.html                     # Interactive showcase
```

---

## Quick Start

### Tokens (CSS)

```html
<link rel="stylesheet" href="./opendesign/design-systems/vibet-product/tokens/colors_and_type.css">
```

```css
.my-component {
  background: var(--color-surface);
  color: var(--color-text);
  padding: var(--space-lg);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}
```

Switch themes:
```js
document.documentElement.setAttribute('data-theme', 'dark'); // or 'light'
```

### UI Kit (React Native)

Components are token-driven recreations. Copy from `ui-kit-product/components/` and adapt imports to your project structure. Each component consumes tokens via CSS variables or a theme context.

### Preview

Open `ui-kit-product/index.html` in a browser for an interactive showcase of core screens and component states.

---

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Three material effects (glass, liquid, neumorphic) | Codebase implements all three distinctly; each serves a depth layer |
| Magenta primary (`#E400C4`) | Extracted directly; differentiates from education-sector blues |
| System font stack | No custom fonts in codebase; `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto...` |
| Semantic tokens reference raw | Enables theme switching without component changes |
| `data-theme` attribute for theme toggle | Matches React Native `useColorScheme` pattern via context |
| Ionicons for iconography | Used consistently across tab bar, buttons, search, empty states |
| Role colors map to semantic | Admin→primary, Faculty→success, Student→info (from `ROLE_COLOR`) |

---

## Gaps & Assumptions

- **Fonts**: No custom font files found; system stack documented. If brand fonts exist elsewhere, add to `fonts/`.
- **Motion tokens**: Shadow/transition durations extracted where explicit (skeleton 800ms); other timings inferred.
- **Android elevations**: Token file documents iOS shadow values; Android uses `elevation` prop (mapped in theme.ts).
- **Web vs Native**: Tokens are CSS-first; React Native components map to StyleSheet equivalents.
- **Asset optimization**: Logo files copied as-is; consider optimized variants for web.

---

## Next Steps for Canonicalization

1. **Confirm brand voice** — Review `brand/voice-and-tone.md` with product/marketing.
2. **Validate color accessibility** — Check contrast ratios for all semantic pairings.
3. **Add motion tokens** — Define standard durations/easings if not already in codebase.
4. **Extend UI kit** — Add missing screens (auth, home, learn, campus, create, profile).
5. **Web port** — Create React/web versions of components using same tokens.