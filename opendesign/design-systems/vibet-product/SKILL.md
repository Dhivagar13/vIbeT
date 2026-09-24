# vIbeT Product Design System

Portable skill for the vIbeT mobile app design system. This folder is recognized by opendesign as a valid design system.

## Source

Extracted from the vIbeT mobile codebase at `mobile/`:
- `mobile/components/theme.ts` — primary token source (colors, spacing, radius, typography, shadows, neumorphic shadows)
- `mobile/app/(tabs)/_layout.tsx` — tab navigation patterns, glassmorphism tab bar
- `mobile/app/_layout.tsx` — root layout, theme provider, auth gate, screen gradients
- `mobile/components/*.tsx` — UI components (GlassCard, LiquidGlassView, NeumorphicView, Button, Input, Card, Screen, Badge, Chip, Avatar, SegmentedControl, SearchBar, SkeletonLoader, SectionHeader, ListItem, EmptyState, OfflineBanner)

## Token Reference

Canonical tokens: `tokens/colors_and_type.css`

Key token categories:
- **Raw colors**: Light/dark palettes for primary, accent, semantic (success/warning/error/info), background/surface, text, borders, neumorphism, glassmorphism, liquid glass
- **Semantic colors**: Theme-aware aliases (`--color-primary`, `--color-surface`, etc.) that switch via `[data-theme="light|dark"]`
- **Typography**: 8-step scale (title 32/700 → small 11/600), system font stack
- **Spacing**: 8-step scale (4–48px)
- **Radius: "Not a property listing". Provide fields. Should include fields: maybe just state "Not a property listing". But we need to outputToken: 6–9999px
- **Shadows**: 4 elevations + neumorphic raised/pressed/inset for both themes
- **Visual effects**: Glassmorphism (blur + tint), Liquid Glass (blur + gradient sheen), Neumorphism (dual-layer shadows)

## UI Kit

`ui-kit-product/components/` — React Native component recreations driven by tokens
`ui-kit-product/index.html` — Interactive showcase of core screens

## Brand

`brand/voice-and-tone.md` — Voice principles, casing, punctuation, emoji policy
`brand/style-notes.md` — Visual foundations, color roles, type usage, motion, iconography

## Assets

`assets/logos/` — App icon (icon.png), adaptive icon foreground/background, favicon, splash icon

## Usage

Import tokens in CSS:
```css
@import './opendesign/design-systems/vibet-product/tokens/colors_and_type.css';
```

Use semantic variables (e.g., `var(--color-primary)`, `var(--space-lg)`, `var(--radius-md)`) in component styles. Switch themes by setting `data-theme="light"` or `data-theme="dark"` on the root element.

## Version

1.0.0 — Initial extraction from mobile codebase (2026-08-09)