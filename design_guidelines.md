# Design Guidelines: LIC Apartment Hunter

## Design Approach
**System Selected:** Material Design 3 (data-heavy applications with clear hierarchy)

**Core Principles:**
- Clarity over aesthetics - this is a data analysis tool
- Information density without clutter
- Immediate data legibility
- Scannable metrics and controls

## Typography System

**Fonts:** Inter (primary) via Google Fonts CDN
- Hero/Page Title: 2xl/3xl, semibold (600)
- Section Headers: lg/xl, semibold (600)
- Control Labels: sm, medium (500)
- Data Values: base, regular (400) for numbers; mono for scores
- Tooltips/Descriptions: xs/sm, regular (400)

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8 (p-2, gap-4, m-6, h-8)
- Tight groupings: 2
- Standard gaps: 4
- Section padding: 6
- Major spacing: 8

**Grid Structure:**
```
[Sidebar: 320px fixed] | [Map: flex-1 full-height]
```

Left Sidebar breakdown:
- Header: h-16 with app title
- Conditions Panel: flex-1 overflow-auto
- Footer Controls: h-20 sticky bottom

## Component Architecture

### Map Container
- Full viewport height minus any top nav
- Position relative for overlays
- Tooltips appear on hover with backdrop-blur

### Sidebar Conditions Panel
Each condition block:
- Border-b separator between conditions
- Padding: p-4
- Structure per condition:
  - Header row: [Toggle | Condition Name | Weight Value]
  - Weight slider: full width mt-2
  - Parameters accordion (collapsed by default): mt-3
  - Parameter inputs in 2-column grid where applicable

### Control Elements
**Toggles:** Material Design switch component
**Sliders:** Full-width with value labels at ends, current value above thumb
**Inputs:** Outlined style, compact density
**Buttons:**
- Primary (Recompute): filled, medium size
- Secondary: outlined
- Icon buttons: standard 40px touch target

### Map Layer Controls
Floating panel, top-right of map:
- Width: 240px
- Backdrop blur glass effect
- Rounded corners (rounded-lg)
- Padding: p-4
- Checkboxes with layer names
- Grouped by category with dividers

### Hex Tooltip Design
Card component on hover/click:
- Max-width: 280px
- Backdrop blur glass effect
- Padding: p-4
- Structure:
  - Score headline: 4xl mono font
  - Divider
  - Metric list: 2-column grid (label | value)
  - Each metric: text-sm with normalized score bar

### Preset Selector
Horizontal pill buttons at top of sidebar:
- 3 presets side-by-side
- Active state: filled
- Inactive: outlined
- Full width with gap-2

### Export Controls
Bottom of sidebar sticky footer:
- Row of 2 buttons (GeoJSON | CSV)
- Icon + text labels
- Outlined style

## Data Visualization

**Score Heatmap:**
- Use viridis or turbo color scale (via deck.gl built-ins)
- Opacity: 0.6 for overlay readability
- Smooth interpolation

**Hex Overlay:**
- Stroke width: 1px
- Fill opacity: 0.1 when hovered
- Elevation for selected cell (deck.gl)

**Individual Layers:**
- Each uses distinct visual encoding (choropleth vs points vs lines)
- Consistent opacity: 0.7

## Icons
**Library:** Heroicons (outline style) via CDN
- Condition categories: specific icons per type (train for transit, shopping-cart for grocery)
- Controls: cog for settings, eye for visibility
- Export: arrow-down-tray
- Presets: bookmark

## Accessibility
- All controls keyboard navigable
- Focus indicators on all interactive elements
- ARIA labels on sliders with current values
- Tooltip content accessible via keyboard focus
- Min 44px touch targets for mobile consideration

## Responsive Behavior
Desktop-first (primary use case):
- Sidebar fixed 320px
- Map flexible

Tablet/Mobile (if implemented):
- Sidebar becomes bottom sheet (expandable)
- Map takes full viewport
- Controls in overlay panels

## Information Hierarchy
**Primary:** Final suitability score (largest, mono font)
**Secondary:** Individual condition scores (medium size, grid)
**Tertiary:** Raw metrics (smallest, supporting data)
**Meta:** Parameter labels, descriptions (muted, xs)

## Animation
Minimal - data tool priority:
- Smooth map transitions only (300ms)
- Slider thumb drag feedback
- Tooltip fade-in (150ms)
- No decorative animations

## Images
**None required** - This is a functional data application. All visual content is map-based and data-driven.

This design prioritizes rapid data comprehension, precise control manipulation, and efficient spatial analysis workflows.