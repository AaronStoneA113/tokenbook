---
name: design-studio
theme: Warm Stone & Slate Token Studio
stack: Vite + React + TypeScript + Tailwind CSS
---

# DESIGN.md — Design Token & Palette Studio

## 1. Visual Theme & Atmosphere
Clean, tactile token & palette studio. The outer shell uses neutral surfaces driven by `--shell-*` CSS variables, while the live preview pane renders the user's active `DESIGN.md` / ColorHunt palette in real time.

## 2. Colours & Palette Roles
- **Shell Canvas (`--shell-bg`):** `#f3f7f7` (light) / `#0b1113` (dark)
- **Shell Surface (`--shell-surface`):** `#ffffff` (light) / `#121b1e` (dark)
- **Shell Border (`--shell-border`):** `#d8e4e4` (light) / `#213136` (dark)
- **Shell Text (`--shell-text`):** `#102022` (light) / `#edf5f5` (dark)
- **Shell Muted (`--shell-muted`):** `#526a6d` (light) / `#8aa3a8` (dark)
- **Shell Accent (`--shell-accent`):** `#0d9488` (light) / `#2dd4bf` (dark)

## 3. Do's and Don'ts
- **Do** keep the ToolChest standardised footer (`padding: 8px 18px; font-size: 12px;` with `36px`-tall `9px`-radius support buttons).
- **Don't** leave unstyled native `title` tooltips anywhere.
