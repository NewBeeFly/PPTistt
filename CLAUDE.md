# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PPTist is a web-based presentation (slideshow) application built with Vue 3 and TypeScript. It replicates most commonly used features of Microsoft Office PowerPoint and runs entirely in the browser.

## Common Commands

```bash
# Install dependencies (requires Node.js >= 20)
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Type checking
npm run type-check

# Lint and fix
npm run lint
```

Browser access during development: http://127.0.0.1:5173/

## Architecture

### Directory Structure

```
src/
├── assets/           # Static assets (fonts, styles, icons)
├── components/       # Generic UI components (not business-specific)
├── configs/          # Configuration files (animations, fonts, hotkeys, shapes, themes)
├── hooks/           # Reusable Vue composition functions
├── services/        # API methods
├── types/           # TypeScript type definitions
├── store/           # Pinia state management
├── utils/           # Utility functions
└── views/           # Business components
    ├── Editor/      # Slide editor module
    ├── Screen/      # Presentation/slideshow player
    ├── Mobile/      # Mobile editor
    └── components/  # Shared business components
```

### State Management

All presentation data is managed in Pinia stores (see `src/store/`):
- `slides.ts` - Main store for slides, theme, viewport settings, templates
- `edit.ts` - Editor state (selection, clipboard, viewport)
- `snapshot.ts` - History management (undo/redo)
- `AIPPT.ts` - AI PPT functionality

### Canvas System

The canvas uses a normalized coordinate system where the viewport defaults to 1000x562.5 pixels. Elements are positioned using absolute coordinates relative to this base size. The actual render size scales based on the visible canvas area.

### Element Types

Elements are defined in `src/types/slides.ts` with these core types:
- `text` - Rich text with ProseMirror
- `image` - Images with crop, filters, tint
- `shape` - SVG shapes with fill, stroke, shadow
- `line` - Lines, polylines, curves
- `chart` - Charts using ECharts
- `table` - Tables with merge cells, styling
- `latex` - LaTeX formulas
- `video` - Video elements
- `audio` - Audio elements

### Key Entry Points

- `src/main.ts` - Application entry point
- `src/App.vue` - Root component
- `src/views/index.ts` - Editor entry
- `src/views/screen.ts` - Screen/player entry
- `src/views/main.ts` - Main view with editor/screen routing

### Adding Custom Elements

To add a new element type:
1. Define types in `src/types/slides.ts` (add to `ElementTypes` enum and create interface)
2. Add config in `src/configs/element.ts` (name, min size)
3. Create element component in `src/views/components/element/`
4. Register in `EditableElement.vue`, `ThumbnailElement.vue`, `ScreenElement.vue`
5. Create style panel in `src/views/Editor/Toolbar/ElementStylePanel/`
6. Add create method in `src/hooks/useCreateElement.ts`

### Build Tools

- **Vite** - Build tool
- **Vue 3** - Framework
- **TypeScript** - Language
- **Pinia** - State management
- **SCSS** - Styling
- **ProseMirror** - Rich text editing
- **ECharts** - Charts
- **pptxgenjs** - PPTX export

### Development Notes

- Custom icons go in `src/assets/icons/` and are loaded via `unplugin-icons`
- Global SCSS variables/mixins are auto-imported via Vite config
- API proxy forwards `/api` to `https://server.pptist.cn` for AI features
- Element rendering uses both "editable" (with handlers) and "base" (thumbnail/screen) variants

## Relevant Documentation

- [Project Directory and Data Structure](/doc/DirectoryAndData.md)
- [Canvas and Elements Fundamentals](/doc/Canvas.md)
- [How to Customize an Element](/doc/CustomElement.md)
- [About AI PPT](/doc/AIPPT.md)
