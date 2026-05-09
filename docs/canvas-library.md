# Canvas System & Component Library

## Canvas (`/canvas`)

The Gen UI Canvas is an open-ended drag-and-drop workspace where AI agents place components at runtime.

### Tech Stack
- **@dnd-kit** — drag and drop with `PointerSensor` (4px activation distance)
- **Zustand** — shared canvas store between `/canvas` and `/library`
- **Canvas dimensions:** 1600×2400px virtual canvas with 25%–200% zoom

### Zustand Store API

```typescript
// lib/canvas-store.ts
import { useCanvasStore } from "@/lib/canvas-store"

const {
  items,        // CanvasItem[]
  selectedId,   // string | null
  tokens,       // DesignTokens
  isDragging,   // boolean
  addItem,      // (item: Omit<CanvasItem, "id" | "createdAt">) => string
  updateItem,   // (id: string, patch: Partial<CanvasItem>) => void
  removeItem,   // (id: string) => void
  selectItem,   // (id: string | null) => void
  bringToFront, // (id: string) => void
  sendToBack,   // (id: string) => void
  setTokens,    // (tokens: DesignTokens) => void
  clearCanvas,  // () => void
} = useCanvasStore()
```

### Canvas Item Types

| Type | Widget | Props |
|------|--------|-------|
| `chart` | ChartWidget | chartType (bar/line/area), data[], xKey, yKeys[] |
| `line-chart` | ChartWidget | data[], xKey, yKeys[] |
| `pie` | ChartWidget | data[], nameKey, valueKey |
| `metric` | MetricWidget | label, value, trend?, delta? |
| `text` | TextWidget | content, variant (heading/body/caption) |
| `table` | TableWidget | columns[], rows[][] |
| `code` | CodeWidget | code, language |
| `alert` | AlertWidget | message, severity (info/warning/error/success) |
| `divider` | DividerWidget | — |

### AI Actions (useCopilotAction)

```typescript
// Add a single item
addCanvasItem({
  type: "chart",
  props: { chartType: "bar", data: [...], xKey: "month", yKeys: ["revenue"] },
  x: 100, y: 200, width: 480, height: 320
})

// Build a full dashboard layout
buildDashboard({
  title: "Q4 Sales Overview",
  components: [
    { type: "metric", props: { label: "Total Revenue", value: "$2.4M", trend: "up" } },
    { type: "chart", props: { chartType: "line", data: [...] } },
  ]
})

// Clear everything
clearCanvas()
```

---

## Component Library (`/library`)

The component library page browses the component catalog and exposes the design token editor.

### Component Catalog

Defined in `lib/component-catalog.ts`. 35+ components across 5 categories.

**Key functions:**
```typescript
getComponent(id: string): ComponentDefinition | undefined
getCatalogByCategory(category: string): ComponentDefinition[]
searchCatalog(query: string): ComponentDefinition[]
```

**Categories:**

| Category | Components |
|----------|-----------|
| Layout | Card, Grid |
| Data | BarChart, LineChart, PieChart, MetricCard, DataTable |
| Input | TextInput, Slider, Select |
| Feedback | Alert, Badge, ProgressBar |
| shadcn/ui | Button, Card, Badge (shadcn new-york style) |

**ComponentDefinition shape:**
```typescript
interface ComponentDefinition {
  id: string
  name: string
  description: string
  category: "layout" | "data" | "input" | "feedback"
  source?: "shadcn" | "custom"
  params: Record<string, ParamDefinition>
  demoProps: Record<string, unknown>
  tags: string[]
}
```

### Design Token System

Defined in `lib/design-tokens.ts`. Tokens are applied as CSS custom properties.

```typescript
interface DesignTokens {
  colors: {
    primary: string
    secondary: string
    accent: string
    background: string
    surface: string
    text: string
    textMuted: string
    border: string
  }
  typography: {
    fontFamily: string
    baseSize: string
    scale: number
  }
  spacing: { base: string; scale: number }
  radius: { sm: string; md: string; lg: string }
}

// Convert tokens to CSS custom properties
tokensToCssVars(tokens: DesignTokens): string
// Returns: "--color-primary: #8b5cf6;\n--color-secondary: #06b6d4;\n..."
```

**Preset Themes:**

| Theme | Primary | Secondary | Background |
|-------|---------|-----------|------------|
| EIN Dark (default) | `#8b5cf6` violet | `#06b6d4` cyan | `#020410` |
| Ocean Blue | `#3b82f6` | `#06b6d4` | `#020c1a` |
| Forest | `#22c55e` | `#10b981` | `#020d08` |
| Sunset | `#f97316` | `#ef4444` | `#120501` |
| Minimal Light | `#6366f1` | `#3b82f6` | `#ffffff` |
