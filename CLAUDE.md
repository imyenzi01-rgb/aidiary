# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 application created with [EasyNext](https://github.com/easynext/easynext), a Korean Next.js boilerplate. The project appears to be building a chat-based diary application with AI integration and image generation capabilities using Supabase as the backend.

## Development Commands

```bash
# Development server (uses Turbopack)
npm run dev

# Production build
npm run build

# Start production server
npm start

# Run ESLint
npm run lint
```

Dev server runs on `http://localhost:3000`

## Tech Stack & Key Dependencies

- **Framework**: Next.js 16 (App Router, React 19)
- **Styling**: Tailwind CSS v4.1 with CSS variables for theming
- **UI Components**: Shadcn UI (Radix UI primitives)
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Form Handling**: React Hook Form with Zod validation
- **HTTP Client**: Axios
- **Utilities**:
  - `es-toolkit` - Modern utility library (Lodash alternative)
  - `ts-pattern` - Pattern matching for TypeScript
  - `date-fns` - Date utilities
  - `react-use` - Collection of React hooks
- **Icons**: Lucide React
- **Animation**: Framer Motion
- **Database**: Supabase (PostgreSQL)

## Code Architecture: Feature-Sliced Design (FSD)

This project follows **Feature-Sliced Design**, organizing code by user features rather than technical roles.

### Core Principle

Structure code by **user features** rather than technical categories (components, hooks, utils).

### Layer Hierarchy (top → bottom)

```
src/
├── app/        # Entry points, global config, providers, routing (Next.js App Router)
├── views/      # Complete page units (composition layer with 1:1 URL path mapping)
├── widgets/    # Independent and composable UI blocks (header, sidebar, dashboard)
├── features/   # User interaction features (create-diary, send-message, filter-list)
├── entities/   # Business domain data structures (diary, chat-session, user)
└── shared/     # Reusable common code (api, config, lib, ui)
```

### Strict Import Rules

**Layer reference rules:**
- ✅ Only upper layers can import from lower layers
- ❌ Same-level layer imports are forbidden
- ❌ Reverse imports are strictly forbidden

```typescript
// ✅ Allowed
features/ → entities/ → shared/
views/ → widgets/ → features/
widgets/ → features/ → entities/

// ❌ Forbidden
entities/ → features/
features/A → features/B
shared/ → entities/
```

### Slice Structure

Each slice is organized by business domain:

```
features/
  create-diary/
    model/      # State, logic (Zustand stores, React Query hooks)
    ui/         # Components
    api/        # API calls (Supabase, external APIs)
    lib/        # Utilities
    index.ts    # Public API (explicit named exports only)
```

### Public API Rules

Each slice exports **only through index.ts**:

```typescript
// ✅ Correct approach - features/create-diary/index.ts
export { CreateDiaryForm } from './ui/CreateDiaryForm';
export { useCreateDiary } from './model/useCreateDiary';

// ❌ Forbidden
export * from './ui';  // star export forbidden
```

### Integration with Next.js App Router

- `src/app/` - Next.js routing + FSD app layer (providers, layouts, global config)
- `src/views/` - Page composition layer (page components used in app routes)
- `src/shared/ui/` - Shadcn UI components location
- `src/shared/lib/` - Common utilities (utils.ts, cn helper, etc.)
- `src/shared/api/` - Supabase client, API configuration

### Adding New Features

When adding new features:

1. **Determine layer**: Choose which layer the feature belongs to
2. **Name slice**: Use verb+noun format (create-diary, send-message, filter-sessions)
3. **Separate segments**: Split slice internals into model, ui, api, lib
4. **Define Public API**: Explicitly declare only necessary exports in index.ts

Example:
```typescript
// src/features/create-diary/index.ts
export { CreateDiaryButton } from './ui/CreateDiaryButton';
export { useCreateDiaryMutation } from './model/useCreateDiaryMutation';

// src/views/diary-page/index.ts
export { DiaryPage } from './ui/DiaryPage';

// Usage in app route
import { DiaryPage } from '@/views/diary-page';
```

### Benefits

- Code changes are isolated to single slices
- Minimizes merge conflicts between team members
- Clear responsibility ownership for debugging
- Enables feature-based code reviews and testing

## Current Project Structure

```
src/
├── app/                    # Next.js App Router + FSD app layer
│   ├── layout.tsx         # Root layout with font setup
│   ├── page.tsx           # Home page
│   ├── providers.tsx      # Client-side providers (React Query, Theme)
│   └── globals.css        # Global styles with Tailwind
├── components/
│   └── ui/                # Shadcn UI components (migrate to shared/ui/)
├── hooks/                 # Custom React hooks (migrate to appropriate layers)
│   └── use-toast.ts
└── lib/
    └── utils.ts           # Utility functions (migrate to shared/lib/)
```

**Migration Note**: The existing `components/ui/`, `hooks/`, `lib/` structure will be gradually migrated to the `shared/` layer to align with FSD.

## Architecture Notes

### Providers Pattern
- Global providers are centralized in `src/app/providers.tsx`
- React Query client is properly initialized for SSR (different instances for server/browser)
- Theme provider uses `next-themes` with class-based dark mode
- Default React Query staleTime is 60 seconds to optimize SSR

### TypeScript Configuration
- Path alias `@/*` maps to `src/*`
- `strictNullChecks` and `noImplicitAny` are disabled
- Target is ES2017

### Styling System
- Uses CSS variables for theming (HSL color format)
- Dark mode via `class` strategy (`.dark` class on `<html>`)
- Tailwind config includes custom animations for Radix UI components
- The `cn()` utility in `src/lib/utils.ts` merges Tailwind classes using `clsx` and `tailwind-merge`

### Next.js Configuration
- ESLint is ignored during builds (`ignoreDuringBuilds: true`)
- Remote images allowed from all hostnames (`hostname: '**'`)

### Database Schema (Supabase)
The application uses three main tables:
- `chat_sessions` - Conversation sessions that become diary entries
- `chat_messages` - Individual messages in conversations (user/assistant roles)
- `diaries` - Generated diary entries with text and image URL (one per day)

## Shadcn UI Components

Components are managed via `components.json`:
- Style: default
- Base color: neutral
- Uses CSS variables for theming
- RSC (React Server Components) enabled

To add new components:
```bash
npx shadcn@latest add [component-name]
```

## Environment Variables

Create `.env.local` from `.env.example`. The project expects Supabase credentials and possibly AI service API keys for diary generation.

## Code Style

- ESLint rules are relaxed (no-explicit-any, no-unused-vars disabled)
- Uses `'use client'` directive for client components
- Fonts: Geist Sans and Geist Mono from next/font/google

## EasyNext CLI

This project was generated with EasyNext CLI. Useful commands:

```bash
# Update to latest version
npm i -g @easynext/cli@latest

# Add Supabase integration
easynext supabase

# Add authentication (Next-Auth)
easynext auth
easynext auth idpw
easynext auth kakao

# Add services
easynext gtag        # Google Analytics
easynext clarity     # Microsoft Clarity
easynext channelio   # ChannelIO
easynext sentry      # Sentry
easynext adsense     # Google Adsense
```

## Notes for AI Assistance

### When Adding New Features

**ALWAYS follow FSD principles:**

1. **Identify the layer**: Determine if it's a feature, entity, widget, or shared utility
2. **Create proper slice structure**: Use model/, ui/, api/, lib/ segments
3. **Define Public API**: Create index.ts with explicit named exports only
4. **Respect import hierarchy**: Only import from lower layers

Example workflow:
```typescript
// 1. Create feature slice
src/features/create-diary/
  ├── model/useCreateDiary.ts        # React Query mutation
  ├── ui/CreateDiaryButton.tsx       # UI component
  ├── api/createDiaryApi.ts          # Supabase API call
  └── index.ts                        # export { CreateDiaryButton, useCreateDiary }

// 2. Use in widget or page
import { CreateDiaryButton } from '@/features/create-diary';
```

### Component Guidelines

- **Shadcn UI components**: Keep in `src/shared/ui/` (or current `src/components/ui/`)
- **Feature-specific components**: Place in `src/features/{feature-name}/ui/`
- **Reusable UI blocks**: Place in `src/widgets/{widget-name}/ui/`
- Use `cn()` utility from `src/shared/lib/utils.ts` for className merging

### Data Layer

- **React Query**: Use in `features/{feature}/model/` for data fetching
- **Zustand stores**: Create in `features/{feature}/model/` or `entities/{entity}/model/`
- **API calls**: Define in `features/{feature}/api/` or `entities/{entity}/api/`
- **Supabase client**: Initialize in `src/shared/api/supabase.ts`

### Form Handling

- Use React Hook Form with Zod validation
- Define schemas in `features/{feature}/model/schema.ts`
- Form components in `features/{feature}/ui/`

### Business Entities

Based on database schema, create entities:
- `src/entities/diary/` - Diary domain (model, api, types)
- `src/entities/chat-session/` - Chat session domain
- `src/entities/chat-message/` - Message domain

### Path Aliases

Use `@/` prefix for all imports:
```typescript
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { useDiary } from '@/entities/diary';
import { CreateDiaryButton } from '@/features/create-diary';
```

### Additional Notes

- Korean comments in database schema indicate this may be a Korean-language application
- ESLint rules are relaxed for rapid development
- The main page (`src/app/page.tsx`) demonstrates fetching package version from npm registry using axios
