# CeyLyrics Design System & UI/UX Guidelines

> **Doc ID**: `DS-CEY-2026-V1`  
> **Design Team**: Apple-Grade UI/UX Design System Group  
> **Aesthetic Pillars**: Minimalist | Obsidian Translucency | Fluid Typography | Tactile Micro-Interactions  
> **Accessibility**: WCAG 2.1 Level AA Compliant | Full Reduced Motion & High Contrast Support  

---

## 1. Design Tokens & Core Color System

The CeyLyrics design system is built on an **Obsidian Dark Foundation** (`#07090E`) with vibrant neon accents, glassmorphic translucency, and precise contrast ratios.

```css
:root {
  /* Surface & Background Tokens */
  --bg-app: #07090E;
  --bg-surface-elevated: #0D111A;
  --bg-card: rgba(17, 24, 39, 0.65);
  --bg-card-hover: rgba(30, 41, 59, 0.80);
  --bg-[#07090E]-translucent: rgba(7, 9, 14, 0.85);

  /* Border & Glass Lines */
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-medium: rgba(255, 255, 255, 0.15);
  --border-glow-cyan: rgba(6, 182, 212, 0.40);
  --border-glow-emerald: rgba(16, 185, 129, 0.40);

  /* Neon Accent Tokens */
  --accent-cyan: #06B6D4;
  --accent-cyan-hover: #22D3EE;
  --accent-emerald: #10B981;
  --accent-purple: #8B5CF6;
  --accent-amber: #F59E0B;
  --accent-rose: #F43F5E;

  /* Typography Neutral Scale */
  --text-primary: #F9FAFB;
  --text-secondary: #9CA3AF;
  --text-muted: #6B7280;
  --text-disabled: #4B5563;
}
```

### Color Palette Function Matrix

| Token Name | Hex Code | Primary Usage | Contrast Ratio vs Background |
| :--- | :--- | :--- | :--- |
| **Obsidian Core** | `#07090E` | Main app canvas background | Base (1:1) |
| **Slate Surface** | `#0D111A` | Secondary panels, drawer backgrounds | 1.2:1 |
| **Cyan Glow** | `#06B6D4` | Primary CTAs, active chords, highlights | 8.4:1 (AAA) |
| **Emerald Accent**| `#10B981` | Success states, karaoke active line glow | 7.9:1 (AAA) |
| **Amber Warmth** | `#F59E0B` | Ratings, encyclopedia spotlights, warnings | 10.2:1 (AAA) |
| **Purple Vector** | `#8B5CF6` | AI features, vector search badges | 6.5:1 (AA) |

---

## 2. Spacing System & Layout Grid

CeyLyrics uses a strict **8-point Spatial System** (with 4px micro-spacing for dense UI elements).

```
4px   - xxs (Micro padding)
8px   - xs  (Icon gaps, badge padding)
12px  - sm  (Compact button padding)
16px  - md  (Card interior padding)
24px  - lg  (Section gaps, container margins)
32px  - xl  (Modal interiors)
48px  - 2xl (Hero section padding)
64px  - 3xl (Major section margins)
```

### Responsive Breakpoint Grid
* **Mobile (sm)**: $< 640\text{px}$ (1 Column, 16px Gutters)
* **Tablet (md)**: $640\text{px} \rightarrow 1024\text{px}$ (2-3 Columns, 24px Gutters)
* **Desktop (lg)**: $1024\text{px} \rightarrow 1280\text{px}$ (12 Columns, 32px Gutters, Max Width `1280px`)
* **Ultra-wide (xl)**: $> 1280\text{px}$ (Centered Layout, Max Container Width `1400px`)

---

## 3. Multilingual Typography System

The typography architecture provides seamless, high-legibility rendering across English, Sinhala Unicode, and Tamil Unicode scripts.

```
                              +---------------------------------------+
                              |          MULTILINGUAL STACK           |
                              +-------------------+-------------------+
                                                  |
           +--------------------------------------+--------------------------------------+
           |                                      |                                      |
+----------v----------+                +----------v----------+                +----------v----------+
|  English / Numbers  |                |   Sinhala Unicode   |                |    Tamil Unicode    |
|   Inter / Outfit    |                | Noto Sans / Abhaya  |                |   Noto Sans Tamil   |
+---------------------+                +---------------------+                +---------------------+
```

### Typography Scale Matrix

| Role | Font Family | Size | Weight | Line Height | CSS Utility Class |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | Outfit | 64px | 800 (Extrabold)| 1.1 | `.text-hero` |
| **Sinhala Headline**| Abhaya Libre | 36px | 700 (Bold) | 1.2 | `.font-sinhala-title` |
| **Section Title** | Outfit / Inter | 24px | 700 (Bold) | 1.3 | `.text-section-title` |
| **Body (English)** | Inter | 16px | 400 (Regular) | 1.6 | `.text-body` |
| **Body (Sinhala)** | Noto Sans Sinhala | 16px | 500 (Medium) | 1.8 | `.font-sinhala` |
| **Chord Notation** | JetBrains Mono | 13px | 700 (Bold) | 1.0 | `.font-mono` |

---

## 4. Elevation, Depth & Shadow System

```
Level 0 (Flat)    : box-shadow: none; border: none;
Level 1 (Card)    : box-shadow: 0 4px 20px -5px rgba(0, 0, 0, 0.5); border: 1px solid rgba(255, 255, 255, 0.08);
Level 2 (Hover)   : box-shadow: 0 10px 30px -10px rgba(6, 182, 212, 0.2); border: 1px solid rgba(6, 182, 212, 0.3);
Level 3 (Modal)   : box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.85); border: 1px solid rgba(255, 255, 255, 0.15);
```

---

## 5. Motion Architecture & Spring Physics

CeyLyrics micro-interactions utilize Apple-style spring physics powered by **Framer Motion**:

```typescript
// Framer Motion Spring Config Preset
export const SPRING_TRANSITION = {
  type: "spring",
  stiffness: 400,
  damping: 30,
  mass: 0.8
};

export const CARD_HOVER_ANIMATION = {
  initial: { y: 0, scale: 1 },
  hover: { y: -4, scale: 1.01 },
  transition: SPRING_TRANSITION
};
```

---

## 6. Glassmorphism & Translucency Specification

```css
.glass-panel {
  background: rgba(17, 24, 39, 0.65);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.glass-panel-hover {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.glass-panel-hover:hover {
  background: rgba(30, 41, 59, 0.80);
  border-color: rgba(6, 182, 212, 0.30);
  box-shadow: 0 10px 30px -10px rgba(6, 182, 212, 0.15);
  transform: translateY(-2px);
}
```

---

## 7. Component Specifications

### 7.1 Buttons
* **Primary Neon CTA**: `bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 font-bold shadow-lg shadow-cyan-500/20 hover:scale-105`.
* **Secondary Glass Button**: `bg-slate-900/80 text-slate-200 border border-white/10 hover:bg-white/5`.
* **Transposer Button**: `w-8 h-8 bg-slate-800 hover:bg-slate-700 font-mono font-bold text-white rounded-lg flex items-center justify-center`.

### 7.2 Forms & Search Inputs
* `bg-slate-900/90 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-400 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500`.

### 7.3 Multilingual Lyrics Viewer Component
```
+-----------------------------------------------------------------------+
|  [සිංහල අකුරු]  [Romanized]  [English]  |  [Type: 18px]  [Auto Scroll] |
+-----------------------------------------------------------------------+
|                                                                       |
|  නිම් හිම් සෙවූ මා සසල ආදරේ                                            |
|  නෙතින් නෙත බල බලා ඉමු අපි අපේම ලෝකයේ...                              |
|                                                                       |
+-----------------------------------------------------------------------+
```

### 7.4 Synchronized Karaoke Stage Player Component
```
+-----------------------------------------------------------------------+
| 🎤 CeyLyrics Sync Karaoke  •  Nim Him Sewwa          [0.8x] [1.0x] [⛶] |
+-----------------------------------------------------------------------+
|                                                                       |
|               නිම් හිම් සෙවූ මා සසල ආදරේ                               |
|              Nim him sewwa ma sasala aadare                           |
|                                                                       |
+-----------------------------------------------------------------------+
|  0:14 ═══════════════════════════════════════════════◯═════ 4:14      |
+-----------------------------------------------------------------------+
```

### 7.5 Interactive Chord Studio & Fretboard Visualizer Component
```
+------------------------------------+  +-------------------------------+
| [Key: Em] [b] [↺] [#]  [Capo: Fret 2]|  | Em Chord Visualizer           |
|                                    |  | Nut: ═══                      |
| [Em]නිම් හිම් සෙවූ මා [D]සසල ආ[Em]දරේ  |  | String 5: ◯ (Fret 2)          |
| නෙ[Am]තින් නෙත බල බලා ඉමු [D]ලෝකයේ  |  | String 4: ◯ (Fret 2)          |
+------------------------------------+  +-------------------------------+
```

---

## 8. Accessible UI Guidelines (WCAG 2.1 Level AA)

1. **Keyboard Focus Rings**: Visible high-contrast focus rings (`outline: 2px solid #06B6D4; outline-offset: 2px;`) on all interactive buttons, tabs, and form controls.
2. **Screen Reader ARIA Attributes**:
   - `aria-label="Transpose Key Up"` on transposer buttons.
   - `role="tablist"` and `aria-selected="true"` on lyrics language script switchers.
   - `aria-live="polite"` on karaoke line updates.
3. **Reduced Motion**: Honored globally via CSS media query:
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, ::before, ::after {
       animation-duration: 0.01ms !important;
       transition-duration: 0.01ms !important;
     }
   }
   ```
