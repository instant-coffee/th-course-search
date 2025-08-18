# TH Course Search

A modern, interactive course tree search application built for Top Hat students to explore and navigate their course assignments and materials in a hierarchical structure.

## 🚀 Features

- **Interactive Course Tree**: Collapsible hierarchical display with smooth animations
- **Smart Search**: Search through course modules, assignments, and questions
- **Numerical Ordering**: Modules automatically sorted in logical order (Module 1, Module 2, etc.)
- **Progressive Disclosure**: Click to expand course sections and reveal child items
- **Result Tally**: Shows count of matching parent modules
- **Popular Searches**: Animated suggestions when no search is performed
- **Responsive Design**: Works seamlessly across desktop and mobile devices

## 🛠️ Technologies Used

- **React 19.1** - Modern functional components with hooks
- **TypeScript** - Strict type safety and enhanced developer experience
- **Vite** - Fast development server and optimized builds
- **TailwindCSS 4.1** - Utility-first CSS framework with custom theme
- **React Query (TanStack Query)** - Server state management with caching and deduplication
- **Vitest** - Lightning-fast unit testing with React Testing Library
- **ESLint** - Code quality and consistency enforcement

## 📦 Installation & Setup

1. **Clone the repository**

   ```zsh
   gh repo clone instant-coffee/th-course-search
   cd th-course-search
   ```

2. **Install dependencies**

   ```zsh
   pnpm install
   ```

3. **Start development server**

   ```zsh
   pnpm dev
   ```

   The app will be available at `http://localhost:5173/`

## 🧪 Testing

Run the comprehensive test suite:

```bash
# Run tests in watch mode
pnpm test

# Run tests once
pnpm test:run

# Run tests with UI
pnpm test:ui
```

**Test Coverage:**

- API service functionality and error handling
- Tree building and sorting algorithms
- Component rendering and interactions
- Collapsible tree behavior
- Navigation functionality

## 🏗️ Build & Deploy

```bash
# Build for production
pnpm build

# Preview production build
pnpm preview

# Lint code
pnpm lint
```

## 📁 Project Structure

```typescript
src/
├── components/          # React components
│   ├── CourseItemCard.tsx      # Individual course item with expand/collapse
│   ├── CourseTreeDisplay.tsx   # Tree container with search results
│   ├── Navigation.tsx          # Top navigation bar
│   └── SearchForm.tsx          # Search input and submit handling
├── hooks/              # Custom React hooks
│   └── useCourseTree.tsx      # React Query hook for course search API
├── services/           # API and data services
│   ├── courseApi.ts           # Course search API integration
│   └── stubbedResponse.ts     # Mock data for development
├── utils/              # Business logic utilities
│   └── treeBuilder.ts         # Tree construction and sorting
├── types.ts            # TypeScript type definitions
└── App.tsx            # Main application component
```

## 🔍 Key Code Areas

### Tree Building Algorithm

The [`treeBuilder.ts`](file:///Users/lachlan/DEV/th-course-search/src/utils/treeBuilder.ts) contains the core logic for:

- Converting flat API responses to hierarchical tree structures
- Sorting modules in numerical order (Module 1, Module 2, etc.)
- Flattening trees for display while maintaining hierarchy

### Interactive Components

- [`CourseItemCard.tsx`](file:///Users/lachlan/DEV/th-course-search/src/components/CourseItemCard.tsx) - Handles click events, expand/collapse animations
- [`CourseTreeDisplay.tsx`](file:///Users/lachlan/DEV/th-course-search/src/components/CourseTreeDisplay.tsx) - Manages visibility state and popular search cycling

### React Query Integration

[`useCourseTree.tsx`](file:///Users/lachlan/DEV/th-course-search/src/hooks/useCourseTree.tsx) provides optimized data fetching with:

- **Smart Caching**: Automatic request deduplication with `queryKey: ['courseTree', activeQuery.toLowerCase()]`
- **Retry Logic**: Built-in retry for transient network errors
- **Request Cancellation**: Automatic cleanup via AbortSignal
- **Stale-while-revalidate**: Configurable cache timing with `staleTime/gcTime`

### API Integration

[`courseApi.ts`](file:///Users/lachlan/DEV/th-course-search/src/services/courseApi.ts) provides the core search functionality:

- Error handling for network failures
- Query parameter encoding
- Stubbed responses for development

## 🎨 Design Features

### Visual Hierarchy

- **Parent Modules**: Purple background (`#934af4`) with white text and prominent padding
- **Child Items**: Subtle gray styling with left borders and indented layout
- **Expansion Indicators**: Rotating arrows (▶) that indicate collapsible items

### Animations

- **Slide-in Effects**: Child items animate from left when expanded
- **Smooth Transitions**: 300ms duration for expand/collapse actions
- **Popular Search Cycling**: Fade in/out animation every 3 seconds

### Responsive Layout

- **TailwindCSS Grid**: Responsive breakpoints for mobile and desktop
- **Flexible Containers**: Adapts to different screen sizes
- **Accessible Focus States**: Keyboard navigation support

## 🔧 Development

### Commands Reference

```zsh
pnpm dev      # Start development server
pnpm build    # Build for production  
pnpm test     # Run tests in watch mode
pnpm lint     # Check code quality
```

### Code Style

- **Functional Components**: Using modern React patterns with hooks
- **TypeScript Strict Mode**: Enhanced type safety with `verbatimModuleSyntax`
- **Utility-First CSS**: TailwindCSS for consistent design system
- **Test-Driven Development**: Comprehensive test coverage with Vitest

### API Endpoint

`https://coursetreesearch-service-sandbox.dev.tophat.com/?query={SEARCH_TERM}`

## 🤝 Contributing

1. Follow the existing code style and patterns
2. Add tests for new functionality
3. Update [`README.development.md`](file:///Users/lachlan/DEV/th-course-search/README.development.md) with implementation details
4. Run `pnpm build` and `pnpm test:run` before committing

For detailed development notes and implementation decisions, see [`README.development.md`](file:///Users/lachlan/DEV/th-course-search/README.development.md).
