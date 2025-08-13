# AGENT.md - TH Course Search

## Commands
- **Dev**: `pnpm dev` (starts Vite dev server)
- **Build**: `pnpm build` (TypeScript build + Vite build)
- **Lint**: `pnpm lint` (ESLint)
- **Preview**: `pnpm preview` (preview built app)

## Architecture
- React 19.1 + TypeScript + Vite SPA
- Single-page application structure
- Main entry: `src/main.tsx` → `src/App.tsx`
- Static assets in `public/` and `src/assets/`

## Code Style
- Use TypeScript strict mode with React functional components
- Import React from 'react' (no default React import needed)
- Use .tsx for components, .ts for utilities
- CSS modules or global CSS in separate .css files
<!-- - Prefer function declarations over arrow functions for components -->
- Use functional programming principles
- Use absolute imports, include .tsx extension in imports
- Follow ESLint config: recommended + TypeScript + React hooks + React refresh
