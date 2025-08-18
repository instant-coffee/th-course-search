# Development Log - TH Course Search

## Initial Implementation (2025-01-13)

### What Was Added

- **Core Application Structure**: React 19.1 + TypeScript + Vite SPA
- **Type Definitions**: `CourseItem` and `TreeNode` interfaces in `/src/types.ts`
- **API Service**: Course search service in `/src/services/courseApi.ts`
- **Tree Building Logic**: Hierarchical tree construction from flat data in `/src/utils/treeBuilder.ts`
- **Display Component**: Tree visualization with hyphen indentation in `/src/components/CourseTreeDisplay.tsx`
- **Main App**: Search form and state management in `/src/App.tsx`
- **Styling**: Clean, accessible UI styles in `/src/App.css`

### What Was Updated

- **API Endpoint**: Removed `/treesearch` path per TopHat update (was causing 404 errors)
- **Import Statements**: Added `type` imports for TypeScript's `verbatimModuleSyntax` compliance
- **Error Handling**: Simplified catch block to avoid unused variable linting error
- **Development Setup**: Switched to stubbed response data to avoid API rate limits during development

### Implementation Decisions & Coding Style

#### 1. TypeScript Strict Mode Configuration

**Decision**: Used strict TypeScript configuration with `verbatimModuleSyntax: true`
**Reason**: Ensures type safety and explicit import/export behavior
**Reference**: [TypeScript 5.0 verbatimModuleSyntax](https://devblogs.microsoft.com/typescript/announcing-typescript-5-0/#verbatimmodulesyntax)

#### 2. Functional Programming Approach

**Decision**: Used functional components, pure functions for tree building, and immutable state updates
**Reason**: Aligns with React 19.1 best practices and functional programming principles
**Reference**: [React Functional Components](https://react.dev/learn/your-first-component)

#### 3. Tree Building Algorithm

**Decision**: Two-pass algorithm using Maps for O(1) lookups

```typescript
// 1. Build lookup maps
// 2. Create tree nodes recursively
// 3. Flatten for display
```

**Reason**: Efficient O(n) time complexity instead of nested loops O(n²)
**Reference**: [Tree Data Structures](https://en.wikipedia.org/wiki/Tree_(data_structure))

#### 4. Separation of Concerns

**Decision**: Split functionality into distinct modules:

- `/services/` - API calls
- `/utils/` - Business logic
- `/components/` - UI components
- `/types.ts` - Type definitions

**Reason**: Follows React/TypeScript best practices for maintainability and testability
**Reference**: [React File Structure](https://react.dev/learn/thinking-in-react)

#### 5. Error Boundary Pattern

**Decision**: Centralized error handling in main App component with user-friendly messages
**Reason**: Prevents app crashes and provides clear feedback to users
**Reference**: [React Error Handling](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)

#### 6. Monospace Font for Tree Display

**Decision**: Used `font-family: monospace` for tree visualization
**Reason**: Ensures consistent character spacing for hyphen indentation alignment
**Reference**: [CSS Monospace Fonts](https://developer.mozilla.org/en-US/docs/Web/CSS/font-family)

### API Integration Notes

- **Original Endpoint**: `https://coursetreesearch-service-sandbox.dev.tophat.com/treesearch/?query={SEARCH_TERM}`
- **Updated Endpoint**: `https://coursetreesearch-service-sandbox.dev.tophat.com/?query={SEARCH_TERM}`
- **Current State**: Using stubbed response data for development to avoid rate limits

### Tree Display Format

Following requirements for hierarchical display:

- Root items (parent_id: 0) at top level
- Child items indented with hyphens
- Number of hyphens = depth level
- Children appear immediately after their parent

## TailwindCSS Integration (2025-01-13)

### What Was Added

- **TailwindCSS Setup**: Imported Tailwind via `@import "tailwindcss"` in App.css
- **Custom Theme Colors**: Added primary purple (#934af4), pink (#E5166B), and green (#08D493) theme colors
- **Dark Mode Toggle**: State-managed theme switching with React hooks
- **Responsive Design**: Utility-first responsive layout with Tailwind classes

### What Was Updated

- **App Component**: Replaced custom CSS with Tailwind utility classes
- **CourseTreeDisplay**: Enhanced with dark mode support and improved visual hierarchy
- **Styling System**: Migrated from custom CSS to Tailwind's utility-first approach

### Implementation Decisions & Coding Style

#### 1. Utility-First CSS Approach

**Decision**: Replaced custom CSS classes with Tailwind utilities
**Reason**: Better maintainability, consistent design system, and smaller bundle size
**Reference**: [Tailwind Utility-First](https://tailwindcss.com/docs/utility-first)

#### 2. Dark Mode Implementation

**Decision**: Used class-based dark mode with React state management

```typescript
useEffect(() => {
  if (darkMode) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}, [darkMode]);
```

**Reason**: Provides instant theme switching without page reload
**Reference**: [Tailwind Dark Mode](https://tailwindcss.com/docs/dark-mode)

#### 3. Custom Theme Integration

**Decision**: Used `@theme` directive to define brand colors
**Reason**: Maintains design consistency while leveraging Tailwind's color system
**Reference**: [Tailwind Theme Configuration](https://tailwindcss.com/docs/theme)

#### 4. Accessibility Considerations

**Decision**: Added focus states, proper contrast ratios, and transition animations
**Reason**: Ensures usability across different user needs and preferences
**Reference**: [WCAG Color Contrast](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)

### Next Steps

- [ ] Test with real API endpoint
- [ ] Add loading spinners
- [ ] Implement search result filtering
- [ ] Add accessibility features (ARIA labels)
- [ ] Consider adding search history
- [ ] Persist dark mode preference in localStorage

### NOTES

### Changes Made

- Added `hasSearched` prop to `CourseTreeDisplay` component
- Updated `App.tsx` to track search state and pass it down
- Modified display logic:
  - Shows nothing (`null`) when no results and no search performed
  - Shows "No results found" only when search was performed but returned empty results
  - Shows results normally when data exists
- Added comprehensive tests covering all scenarios

No search performed + no results = renders nothing
Search performed + no results = shows "No results found"
Has results = shows results regardless of search state

Updated Popular Searches Based on Returned API Data:
Analysis Results:
Based on the coursetree data, I identified the most frequently occurring terms:

"Question" - Most frequent (Question 13.1, 13.2, 13.3, etc.)
"Module" - Major organizational units (Module 13: Chemical Kinetics)
"Chemical" - Core subject matter (Chemical Kinetics)
"Kinetics" - Specific topic that appears frequently
"Assignment" - Common search target (Reading Assignment, Homework Assignment)

New Navigation Component:
Features:

✅ App branding: "TH Course Search" title in white
✅ Two navigation items: "Home" and "Course Work"
✅ Active state management: Highlights current route
✅ Hover effects: Gray-700 background on hover for inactive items
Navigation Items:

Home (/): Default active state
Course Work (/work): Secondary route option

✅ Navigation Bar Added:
Professional top navigation with "Top Hat University" branding
Two routes: Home (/) and Course Work (/work)
Active state highlighting with gray-900 background
Purple brand background (bg-purple) matching your theme
Hover effects and smooth transitions
Replaced old header in App.tsx completely
✅ Parent Element Tally Added:
Functionality:

Counts only parent elements (depth 0) like "Module 13: Chemical Kinetics"
Excludes child items like "Test Bank: Chemical Kinetics" or "Question 13.6"
Smart pluralization: "1 module found" vs "2 modules found"
Clean badge design with white background and border
Display Location:

Top-right of search results header
Only shows when there are results to display
Consistent with overall design language

✅ Collapsible Tree Functionality:
Features Implemented:

- Hierarchical Display: Initially shows only parent modules (depth 0)
- Click to Expand: Click parent items to reveal direct children with sliding animation
- Multi-level Expansion: Each level can be expanded independently
- Visual Indicators: ▶ arrow rotates 90° when expanded
- Sliding Animation: Children slide in from left with opacity fade (300ms duration)

Visual Design:

- Parent modules: Purple background with white text, prominent styling
- Child items: Indented with left border, gray styling
- Slide-in animation: Children animate from left with opacity transition
- Depth indicators: Hyphens still show hierarchical level

State Management:

- Expandable items tracking with Set data structure
- Ancestor checking: Ensures proper nested visibility logic
- Click handling: Only items with children are clickable

✅ Collapsible Course Tree:
Interactive Features:

- Click to expand: Parent modules show ▶ arrow and expand on click
- Sliding animation: Children slide in from left with 300ms transition
- Multi-level support: Each level can be expanded/collapsed independently
- Visual hierarchy: Parent modules with purple background, children indented with border

State Management:

- Expandable tracking using Set for efficient lookups
- Ancestor visibility logic ensuring proper nested display
- Click handling only for items with children

✅ Numerical Module Sorting:
Sorting Logic:

- Module number extraction: Regex /Module (\d+):/ extracts numbers
- Numerical ordering: Module 1, Module 2, Module 3, etc.
- Non-module placement: Items without module numbers appear at end
- Parent-only sorting: Only affects top-level items (depth 0)

Implementation:

- Added extractModuleNumber() function in treeBuilder.ts
- Sort during tree building before creating TreeNode objects
- Maintains child order within each parent

### Refactor `treeBuilder`

#### Notable changes & why they help

- No hidden mutation: Copy before sorting; freeze outputs (Object.freeze) to catch accidental downstream mutation.
- Cycle detection: Prevents runaway recursion on bad data (real‑world saver).
- Orphan policy: Make behavior explicit (attach to root / drop / keep).
- Comparators: rootComparator and siblingComparator make ordering a caller choice. Defaults to your module‑first behavior, with a secondary stable name sort to avoid jitter when numbers tie.
- Regex precompile + single pass extraction: Cuts small but measurable overhead on large lists.
- Iterative flattenTree: Removes recursion depth risk and is typically faster in JS engines.
- Types & immutability: readonly outputs and narrow helpers push correctness to compile time and make runtime bugs louder.

##### Complexity & perf notes

- Build: O(n) to index and group.
- Sorting: O(r log r) for roots (and O(∑s_i log s_i) if sibling sorting is on).
- Flatten: O(n), iterative, minimal allocations.
- Cycle detection: O(n) DFS; can be toggled off if input is trusted (you can gate it behind an option if needed).

### Refactor `Course API`

#### What I changed

- Turned on API_BASE_URL and removed the stub return.
- Added a normalized-query LRU cache (200 entries) so repeated searches are instant.
- Added in‑flight de‑duplication so if two components ask for the same query at once, only one network call happens.
- Added timeout + retry with jittered backoff (fetchWithRetries) for transient failures (429/5xx) to keep it resilient under load.
- Added AbortController support (and merged signals) so you can cancel requests when the user keeps typing.
- Exported clearCourseCache() and an optional prefetchCourseTree() helper.

### Refactor `SearchForm`

#### What changed (and why)

- Introduced useQuery with queryKey: ['courseTree', activeQuery.toLowerCase()].
- Only fetches on submit (preserves UX) using a separate activeQuery state.
- React Query now handles:
- request caching (staleTime/gcTime),
- automatic request de-duplication per queryKey,
- retries for transient errors,
- cancellation via AbortSignal.
- On data, we build and flatten the tree and call onResults.
- On error, we call onError and clear results.
- Button disabled state uses isFetching; added aria-busy and aria-live for a11y.

#### Changes to API

- Kept the live fetch minimal and leaned on React Query for caching/retry/dedupe.
- Commented out manual:
- LRU cache (now redundant),
- in-flight request de-dupe (redundant),
- custom mergeSignals/timeout/retry wrapper (React Query already retries and aborts),
- prefetch utility (replaced by queryClient.prefetchQuery).

``` ts
//option to warm the cache
queryClient.prefetchQuery({
  queryKey: ['courseTree', 'lab'],
  queryFn: ({ signal }) => searchCourseTree('lab', { signal }),
  staleTime: 60_000,
});
```

#### Test Updates

#### What the new tests cover (and why)

- Skips fetch for short queries
  - Ensures we return [] and do not hit the network when query.length < minLength (default 2 or custom).
  - Prevents “chattiness” as users type.
- Correct URL encoding
  - Verifies the query is encodeURIComponent’d and appended to the expected base URL.
- AbortSignal propagation
  - Asserts the signal provided to searchCourseTree is the same one passed into fetch.
  - This is critical for canceling stale requests from React Query.
- Type guard filtering
  - Mocks a mixed payload (valid + invalid shapes).
  - Ensures only valid { id:number, name:string, parent_id:number } items are returned — avoids poisoning cache.
- Non-array safety
  - If the API returns something unexpected (object/string), we return [] gracefully.
- Error on non-OK
  - Confirms HTTP {status} errors throw, which is what React Query expects for retry & error states.
