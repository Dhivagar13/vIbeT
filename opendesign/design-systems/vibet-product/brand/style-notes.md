# vIbeT Style Notes — Visual Foundations

## Color System

### Philosophy
Color serves **role identification** and **depth layering**, not decoration. Three semantic layers:

1. **Role Colors** — Identity anchors (Admin/Magenta, Faculty/Green, Student/Blue)
2. **Surface Colors** — Background hierarchy (background → surface → surfaceElevated)
3. **Effect Colors** — Glass/liquid/neumorphic overlays that adapt to theme

### Palette Roles

| Role | Light | Dark | Usage |
|------|-------|------|-------|
| **Primary** | `#E400C4` | `#F472B6` | Brand actions, admin role, primary buttons, active tab |
| **Primary Light** | `#F472B6` | `#F9A8D4` | Badges, subtle accents, hover states |
| **Primary Dark** | `#A21D8E` | `#E400C4` | Pressed states, emphasis |
| **Accent** | `#7C3AED` | `#C084FC` | Secondary actions, links, decorative highlights |
| **Success** | `#10B981` | `#34D399` | Faculty role, positive states, confirmations |
| **Warning** | `#F59E0B` | `#FBBF24` | Caution, pending states |
| **Error** | `#EF4444` | `#F87171` | Destructive actions, errors, offline banner |
| **Info** | `#0EA5E9` | `#38BDF8` | Student role, informational, search |

### Surface Hierarchy

```
Background (--color-background)          → App canvas, screen gradients
  Surface (--color-surface)               → Cards, inputs, modals, tab bar base
    Surface Elevated (--color-surface-elevated) → Raised cards, dropdowns, sheets
      Glass Light (--color-glass-light)   → Tab bar, overlays (light theme)
      Glass Dark (--color-glass-dark)     → Tab bar, overlays (dark theme)
        Liquid Light/Dark                 → Featured surfaces, hero areas
```

### Glass & Liquid Tokens

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| `--color-glass-light` | `rgba(255,255,255,0.55)` | `rgba(255,255,255,0.55)` | Primary glass surface |
| `--color-glass-dark` | `rgba(255,255,255,0.09)` | `rgba(255,255,255,0.09)` | Deeper glass |
| `--color-glass-border-light` | `rgba(255,255,255,0.6)` | `rgba(255,255,255,0.6)` | Glass border highlight |
| `--color-glass-border-dark` | `rgba(255,255,255,0.18)` | `rgba(255,255,255,0.18)` | Glass border shadow |
| `--color-liquid-light` | `rgba(255,255,255,0.35)` | `rgba(255,255,255,0.35)` | Liquid glass base |
| `--color-liquid-dark` | `rgba(255,255,255,0.06)` | `rgba(255,255,255,0.06)` | Deeper liquid |
| `--color-liquid-sheen-light` | `rgba(255,255,255,0.5)` | `rgba(255,255,255,0.5)` | Gradient sheen start |
| `--color-liquid-sheen-dark` | `rgba(255,255,255,0.16)` | `rgba(255,255,255,0.16)` | Gradient sheen start (dark) |

**Blur intensities**: Glass = 25, Liquid = 55 (expo-blur intensity prop)

### Neumorphism Tokens

| Variant | Light | Dark | Usage |
|---------|-------|------|-------|
| **Highlight** | `rgba(255,255,255,0.6)` | `rgba(255,255,255,0.1)` | Top/left light catch |
| **Shadow** | `rgba(0,0,0,0.15)` | `rgba(0,0,0,0.3)` | Bottom/right depth |
| **Border** | `#E5E7EB` | `#334155` | Subtle edge definition |

**States**: Raised (default), Pressed (compressed), Inset (recessed)

---

## Typography

### Scale (from theme.ts)

| Token | Size/Weight/Line | Usage |
|-------|------------------|-------|
| `--text-title` | 32px / 700 / 40px | Screen titles, hero headings |
| `--text-heading` | 24px / 700 / 32px | Section headers, card titles |
| `--text-subtitle` | 18px / 600 / 26px | Sub-sections, list headers |
| `--text-body` | 16px / 400 / 24px | Body copy, descriptions |
| `--text-body-medium` | 16px / 500 / 24px | Emphasized body, labels |
| `--text-caption` | 13px / 400 / 18px | Metadata, timestamps, helper text |
| `--text-caption-medium` | 13px / 500 / 18px | Chip labels, badge text |
| `--text-small` | 11px / 600 / 16px | Tab labels, tiny metadata |

### Font Stack
```css
--font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
--font-family-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
```

**No custom fonts** in codebase. System stack ensures performance and platform consistency.

### Usage Rules

- **Title/Heading**: Max 2 lines. Truncate with ellipsis if needed.
- **Body**: Comfortable reading width (~60-75ch). Line-height 1.5.
- **Caption**: Always secondary color (`--color-text-secondary`) unless on dark surface.
- **Tab Labels**: `--text-small` (11px/600), uppercase in Ionicons but label uses Title Case.
- **Weight hierarchy**: Bold for structure, Medium for emphasis, Regular for reading.

---

## Spacing System

### Scale (8-step, 4px base)

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | 4px | Icon gaps, tight inline spacing |
| `--space-sm` | 8px | Component internal padding, form gaps |
| `--space-md` | 12px | Standard gap, list item padding |
| `--space-lg` | 16px | Screen padding, card padding, button padding |
| `--space-xl` | 20px | Section gaps, larger component padding |
| `--space-xxl` | 24px | Major section separation |
| `--space-xxxl` | 32px | Screen-to-screen, modal margins |
| `--space-huge` | 48px | Hero sections, empty state vertical padding |

### Application Patterns

- **Screen padding**: `--space-lg` (16px) all sides
- **Card padding**: `--space-lg` (16px)
- **Button padding**: Varies by size (sm: 6/12, md: 12/16, lg: 18/24)
- **List item gap**: `--space-md` (12px) between avatar and text
- **Section header margin-bottom**: `--space-md` (12px)
- **Tab bar height**: 56px fixed, internal padding 4px top/bottom

---

## Border Radius

### Scale (6-step)

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 6px | Badges, small chips, input icons |
| `--radius-md` | 8px | Buttons, inputs, search bar, segmented control |
| `--radius-lg` | 12px | Cards, GlassCard default |
| `--radius-xl` | 16px | LiquidGlassView default, large cards |
| `--radius-xxl` | 24px | Hero containers, modals |
| `--radius-full` | 9999px | Chips (selected), avatar, pill buttons |

### Rules
- **Nested radii**: Inner radius = outer radius - border width - padding (optical alignment)
- **Consistent per component**: Each component type uses one radius token
- **Full radius** only for pills/chips/avatars — never for cards or containers

---

## Shadows & Depth

### Standard Shadows (iOS values)

| Token | Value | Elevation (Android) |
|-------|-------|---------------------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | 1 |
| `--shadow-md` | `0 2px 4px rgba(0,0,0,0.08)` | 3 |
| `--shadow-lg` | `0 4px 8px rgba(0,0,0,0.12)` | 6 |
| `--shadow-xl` | `0 8px 16px rgba(0,0,0,0.15)` | 12 |

### Neumorphic Shadows (dual-layer)

| Variant | Light | Dark |
|---------|-------|------|
| **Raised** | `0 4px 12px rgba(0,0,0,0.1), 0 -2px 4px rgba(255,255,255,0.6)` | `0 4px 12px rgba(0,0,0,0.3), 0 -2px 4px rgba(255,255,255,0.1)` |
| **Pressed** | `0 2px 6px rgba(0,0,0,0.15), 0 -1px 2px rgba(255,255,255,0.6)` | `0 2px 6px rgba(0,0,0,0.4), 0 -1px 2px rgba(255,255,255,0.1)` |
| **Inset** | `inset 0 2px 4px rgba(0,0,0,0.1), inset 0 -2px 4px rgba(255,255,255,0.6)` | `inset 0 2px 4px rgba(0,0,0,0.3), inset 0 -2px 4px rgba(255,255,255,0.1)` |

### Depth Ordering (back to front)
1. Screen gradient background
2. Standard surface (`--color-surface`)
3. Elevated surface (`--color-surface-elevated`)
4. Glass surface (`--color-glass-*`)
5. Liquid surface (`--color-liquid-*`)
6. Neumorphic raised elements
7. Modal/Sheet overlays

---

## Motion & Animation

### Explicit Durations (from codebase)

| Animation | Duration | Easing | Usage |
|-----------|----------|--------|-------|
| Skeleton shimmer | 800ms | ease-in-out (yoyo) | `SkeletonLoader` |
| Press feedback | ~100ms | ease-out | Button, Chip, ListItem activeOpacity |
| Tab switch | Platform default | — | Expo Router tabs |
| Modal present | Platform default | — | Stack presentation |
| Gradient shift (Screen) | Static | — | CSS gradient, no animation |

### Inferred Standards
- **Micro-interactions**: 100-150ms ease-out
- **Transitions**: 200-300ms ease-in-out
- **Complex enter/exit**: 300-400ms ease-out
- **Reduced motion**: Respect `prefers-reduced-motion` — disable shimmer, reduce transitions to 50ms

---

## Iconography

### Icon System: Ionicons (expo-vector-icons)

**Consistent usage across codebase:**
- Tab bar: `home-outline`, `book-outline`, `map-outline`, `add-circle-outline`, `person-outline`, `shield-checkmark-outline`, `school-outline`
- Buttons: `add`, `chevron-forward`, `search`, `cloud-offline`
- Empty states: `file-tray-outline` (default), customizable
- Section headers: `chevron-forward` (action indicator)
- List items: `chevron-forward` (navigation affordance)

### Icon Sizing

| Context | Size | Weight |
|---------|------|--------|
| Tab bar | 20px | Outline |
| Button (sm) | 16px | Outline |
| Button (md/lg) | 20px | Outline |
| Search bar | 20px | Outline |
| Empty state | 56px | Outline |
| Section action | 14px | Outline |
| List chevron | 18px | Outline |
| Offline banner | 16px | Outline |

### Rules
- **Always outline style** — never filled/sharp/duotone variants
- **Color follows text color** — `colors.text`, `colors.textTertiary`, `colors.primary`, `colors.textInverse`
- **No custom SVGs** in codebase — all Ionicons
- **Emoji never used as icons** in UI chrome

---

## Component Visual Patterns

### Buttons
| Variant | Background | Text | Border | Shadow |
|---------|------------|------|--------|--------|
| Primary | `--color-primary` | `--color-text-inverse` | None | Optional neumorphic |
| Secondary | `--color-surface` | `--color-primary` | `--color-border` | Optional neumorphic |
| Ghost | Transparent | `--color-primary` | None | None |
| Danger | `--color-error` | `--color-text-inverse` | None | Optional neumorphic |

**Sizes**: sm (36px h), md (48px h), lg (48px h, more padding)
**States**: Disabled = 50% opacity, Pressed = activeOpacity 0.7

### Cards
| Variant | Background | Border | Shadow |
|---------|------------|--------|--------|
| Default | `--color-surface` | `--color-border` | Optional `--shadow-md` |
| Glass | `--color-glass-*` | `--color-glass-border-*` | Custom (blur + shadow) |
| Elevated | `--color-surface` | `--color-border` | `--shadow-md` |

**Padding**: `--space-lg` (16px), Radius: `--radius-lg` (12px)

### Inputs
- Container: `--color-surface` bg, `--color-border` border, `--radius-md`
- Focus/Error: Border = `--color-error`
- Label: `--text-body-medium`, `--color-text`
- Placeholder: `--color-text-tertiary`
- Left icon: `--color-text-tertiary`, 20px

### Chips
| State | Background | Text | Border | Shadow |
|-------|------------|------|--------|--------|
| Selected | `--color-primary` | `--color-text-inverse` | `--color-primary` | Neumorphic pressed |
| Unselected | `--color-surface` | `--color-text` | `--color-border` | Neumorphic raised |

**Radius**: `--radius-full` (pill), Padding: 10px / 12px

### Tab Bar (from `(tabs)/_layout.tsx`)
- Height: 56px
- Background: Glass (`--color-glass-*`) with 1px border (`--color-glass-border-*`)
- Active tint: `--color-primary`
- Inactive tint: `--color-text-tertiary`
- Label: 10px / 500 / -2px margin-top
- Icon: 20px Ionicons outline
- iOS: Absolute position, safe-area aware

### Screen Gradient (from `ui.tsx` Screen component)
**Light**: `#FDF2F8` → `#FAE8FF` → `#F3E8FF` → `#FDF2F8` (diagonal)
**Dark**: `#060D1F` → `#0B1130` → `#071410` → `#150D1A` (diagonal)
**Purpose**: Provides refractive substrate for glass/liquid surfaces

---

## Layout & Composition

### Grid
- No explicit grid system in codebase
- Flexbox-based layouts with `--space-*` gaps
- Screen padding: `--space-lg` (16px) standard

### Breakpoints (inferred from mobile-first)
- **Mobile**: < 768px (primary target)
- **Tablet**: 768px+ (iOS supports tablet per app.json)
- **Web**: Responsive via CSS tokens

### Safe Areas
- `SafeAreaProvider` at root
- Tab bar absolute on iOS with bottom inset handling
- Screen component respects safe area via padding

---

## Accessibility Visuals

### Contrast Targets (WCAG AA minimum)
| Pairing | Target | Notes |
|---------|--------|-------|
| Text on Surface | 4.5:1 | `--color-text` on `--color-surface` |
| Text on Primary | 4.5:1 | `--color-text-inverse` on `--color-primary` |
| Text on Glass | 4.5:1 | Requires testing — glass opacity varies |
| Border on Surface | 3:1 | `--color-border` on `--color-surface` |
| Focus Indicators | 3:1 | Not explicitly defined — needs audit |

### Focus States
- Not explicitly implemented in codebase
- Recommend: 2px `--color-primary` outline, 2px offset

### Touch Targets
- Minimum 44x44pt (iOS) / 48x48dp (Android)
- Tab bar items: flex:1, min-height 56px ✓
- Buttons: min-height 36-48px ✓
- Chips: ~36px height ✓
- List items: 56px+ with padding ✓

---

## Asset Specifications

### App Icons (from mobile/assets/)

| File | Dimensions | Purpose |
|------|------------|---------|
| `icon.png` | 1024x1024 (393KB) | App store, primary icon |
| `android-icon-foreground.png` | 432x432 (79KB) | Adaptive icon foreground |
| `android-icon-background.png` | 432x432 (18KB) | Adaptive icon background |
| `android-icon-monochrome.png` | 432x432 (4KB) | Monochrome adaptive icon |
| `favicon.png` | 32x32 (1KB) | Web favicon |
| `splash-icon.png` | ~512x512 (18KB) | Splash screen |

### Adaptive Icon Config (from app.json)
- Background color: `#6366f1` (indigo — differs from primary magenta)
- Foreground: `android-icon-foreground.png`
- Background: `android-icon-background.png`
- Monochrome: `android-icon-monochrome.png`

---

## Implementation Notes for Platforms

### React Native (Primary)
- Tokens map to StyleSheet values
- `Platform.select` for shadows (iOS shadow props vs Android elevation)
- `expo-blur` for Glass/Liquid (BlurView intensity/tint)
- `expo-linear-gradient` for Screen gradients and Liquid sheen
- `react-native-reanimated` for Skeleton shimmer

### Web (CSS Tokens)
- All tokens available as CSS custom properties
- Glassmorphism: `backdrop-filter: blur(25px)` + background opacity
- Liquid Glass: `backdrop-filter: blur(55px)` + linear-gradient overlay
- Neumorphism: `box-shadow` with dual layers
- Theme switch: `[data-theme="dark"]` on `<html>`

### Platform Differences
| Feature | iOS | Android | Web |
|---------|-----|---------|-----|
| Shadows | shadowColor/Offset/Opacity/Radius | elevation | box-shadow |
| Blur | BlurView (expo-blur) | BlurView (expo-blur) | backdrop-filter |
| Gradients | LinearGradient (expo) | LinearGradient (expo) | CSS linear-gradient |
| Safe Areas | SafeAreaProvider | SafeAreaProvider | CSS env() |

---

## Anti-Patterns to Avoid

1. **Don't mix material effects randomly** — Each has a depth purpose
2. **Don't use primary magenta for text on light backgrounds** — Fails contrast
3. **Don't add custom shadows on top of neumorphic** — Double depth looks broken
4. **Don't use filled Ionicons** — Outline only, consistent weight
5. **Don't hardcode colors** — Always use semantic tokens
6. **Don't use emoji in UI chrome** — Ionicons only
7. **Don't nest glass inside glass** — Visual noise, performance cost
8. **Don't ignore dark theme** — All tokens have dark variants