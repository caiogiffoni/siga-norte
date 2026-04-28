# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server at localhost:3000
npm run build    # production build (also type-checks)
npm run lint     # ESLint via next lint
```

There is no test suite configured.

## Architecture

**Siga Norte** is a corporate travel management system (passagens aéreas, hotéis, carros) built with Next.js 15.

### Dual routing setup

The project runs **both** Next.js routers simultaneously — this is intentional:

- `src/app/` — App Router: home page (`/`) and client/document view (`/client`)
- `src/pages/` — Pages Router: auth pages (`/login`, `/signup`)

Both routers share the same `ChakraProvider` — App Router wraps it in `src/app/layout.tsx`; Pages Router wraps it in `src/pages/_app.tsx`.

### UI stack

- **Chakra UI v3** (`@chakra-ui/react ^3`) — uses compound component pattern throughout. Key difference from v2: `Card.Root`/`Card.Body`/`Card.Footer`, `Avatar.Root`/`Avatar.Image`, `Field.Root`/`Field.Label`/`Field.ErrorText`. The provider uses `defaultSystem` (no custom theme).
- **Tailwind CSS v4** — imported in `globals.css`; used lightly alongside Chakra.
- **react-icons** — available for icon usage.
- **react-hook-form** — used for form state in login/signup.

### Assets

All image/SVG imports are centralised in `src/assets/images.tsx` and re-exported as a single `Images` object. Import assets from there, not directly from the SVG files.

### Design system

Pages use a dark navy glassmorphism theme: `linear-gradient(135deg, #0f172a, #1e3a5f, #0f172a)` background with `rgba(255,255,255,0.06–0.08)` + `backdropFilter: blur` cards. Use `style={{}}` for gradients and filters rather than Chakra props, as v3 does not support `bgGradient` the same way as v2.

### Path alias

`@/*` maps to `src/*` (configured in `tsconfig.json`).

### Reference designs

UI mockups are in `v0/` (PNG files: admin, login, pag-usuario, sign-up).
