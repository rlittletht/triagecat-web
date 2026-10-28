# TriageCat — Photo Triage Web Application

## Purpose and context for future prompts

TriageCat is a web application for browsing, rating, and annotating photographs. This README documents the project's architectural decisions, preferred coding conventions, and the current **image-grid** approach. 
When helping with future prompts, preserve these decisions unless explicitly asked to change them. Distinguish implemented prototype features from planned production functionality.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React **18.2**, TypeScript, Vite |
| UI | `@fluentui/react-components` **9.56** (Fluent UI v9), `@fluentui/react-icons` |
| Backend | Azure Functions, C#, **.NET 10** isolated worker |
| Data | Azure SQL Database (planned application data storage) |
| Images | Image URLs returned by Azure service; image storage/location and authorization to be finalized |
| Deployment | Frontend built as static assets (e.g., `npm run build`); Azure Functions hosted separately |

### Mandatory React conventions

- **Use React class components**, with `render()`, `state`, lifecycle methods, and class event handlers. **Do not use React hooks inside application class components** (`useState`, `useEffect`, etc.).
- For Fluent UI/other functionality requiring hooks, use the project's `withUseHooks` higher-order-component pattern to inject hook results as props. Keep hook calls inside the functional HOC wrapper, not the class.
- Use TypeScript/TSX, Fluent UI **v9** (not v8), and strongly typed props/state.
- Prefer reusable components, particularly keeping the image tile separate from the grid.
- `React.PureComponent` is suitable for tiles when their props and image object references are managed immutably.
- The global app context is accessible through the `TheAppContext` React context. Avoid global variables or singletons outside of this context.
- Access to the Azure service is through the TtApi (ThetaTriage API) class. This is accessible on the app context in WebApi

### Model types
- The `Asset` class represents a single image and its metadata. It is used in the image grid and tile components.

Example HOC pattern used by the broader project:

```tsx
export function withUseHooks(
    WrappedComponent: React.ComponentType<any>,
    hooks: UseHooksProps[]
) {
    return (props: any) => {
        let propsWithUses = {};
        for (const item of hooks) {
            propsWithUses = { ...propsWithUses, [item.propName]: item.useHook() };
        }
        return <WrappedComponent {...props} {...propsWithUses} />;
    };
}
```

## Image grid — design requirements

1. Fetch the **entire lightweight image manifest once** using TtApi.  Specifically, WebApi.Assets.GetAllAssets
2. The browser requests thumbnails separately as needed using image URLs, `loading="lazy"`, and `decoding="async"`. Browser lazy loading is a hint, not an exact network-fetch limit.
3. Display images in a responsive CSS Grid. The number of columns **automatically varies with container/browser width and user-selected tile size**. Do not hard-code four columns.
4. Keep a **non-scrolling toolbar above the image grid** containing Previous/Next, current page, tile-size selection, visible-row selection, and images-per-page selection.
5. The image area scrolls vertically independently of the toolbar. **Visible rows** controls the viewport height; it does **not** determine the number of images in a page.
6. **Client-side pagination** slices the already loaded manifest. Images-per-page is independent of tile size and viewport row count.
7. Each image tile is a separate, customizable React class component with **controls overlaid on the image**. Current controls are 0–5 star rating and add/edit notes. Allow room for future selection and other triage actions.
8. Image aspect ratio is preserved using `object-fit: contain` within square tiles.
9. Rating and notes changes update local UI state immediately and can be persisted asynchronously to an Azure endpoint.

### Current defaults in the prototype

- Tile size: **160 px**; options: 100, 140, 160, 200, 240, 300, 480 px.
- Visible rows: **4**; options: 2, 3, 4, 5, 6, 8.
- Images per page: **100**; options: 50, 100, 200, 500.
- Grid gap: **10 px**.
- Scroll viewport height: `visibleRows * tileSize + (visibleRows - 1) * 10`.
- CSS grid columns: `repeat(auto-fill, minmax(${tileSize}px, 1fr))`; rows: `grid-auto-rows: ${tileSize}px`.

Because CSS Grid can distribute spare horizontal space among columns, tile *width* can be slightly larger than the selected minimum, while tile *height* stays fixed. If exact square dimensions are required at all widths, revisit this CSS behavior.

## Source layout (image-grid prototype)

```text
src/
  main.tsx
  App.tsx
  components/
    triage/
      TriageImage.ts
      TriageImageGrid.tsx
      TriageImageGrid.css
      TriageImageTile.tsx
      TriageImageTile.css
```

- `TriageImage.ts`: data model and grid props.
- `TriageImageGrid.tsx`: initial manifest fetch, toolbar, pagination, viewport sizing, notes dialog, local metadata updates, optional PATCH persistence.
- `TriageImageTile.tsx`: `React.PureComponent` with thumbnail, star overlay, notes button and notes indicator.
- `*.css`: responsive grid and overlay styling.
- `App.tsx`: `FluentProvider` and sample grid wiring.
- `main.tsx`: React 18 entry point.

## Current frontend contracts

```ts
export interface TriageImage {
    id: string;
    filename: string;
    thumbnailUrl: string;
    rating: number;
    notes?: string;
}

export interface TriageImageGridProps {
    serviceUrl: string;
    updateUrl?: string;
    initialTileSize?: number;
    initialVisibleRows?: number;
    initialPageSize?: number;
    onImageClicked?: (image: TriageImage) => void;
}
```

### Proposed Azure API contract used by the prototype

**GET `/api/images`** returns the complete JSON array (not a `{ items, totalCount }` wrapper):

```json
[
  {
    "id": "123",
    "filename": "DSC_1234.jpg",
    "thumbnailUrl": "https://example.invalid/thumbs/123.jpg",
    "rating": 3,
    "notes": "Good composition"
  }
]
```

**PATCH `/api/images/metadata`** accepts a partial metadata update:

```json
{ "id": "123", "rating": 4 }
```

or

```json
{ "id": "123", "notes": "Needs color correction" }
```

These endpoints describe the **frontend's current expectations**, not a claim that the Azure Functions or database tables have already been implemented. `updateUrl` is optional; without it, edits are in-memory only. API authorization, cross-origin configuration, image URL access, error responses, and SQL schema remain to be designed/integrated.

## Behavior and limitations of the current prototype

- Manifest is fetched on mount with `AbortController` and canceled on unmount.
- Previous/Next and images-per-page operate on the in-memory array; no manifest refetch for toolbar changes.
- Clicking a star assigns that rating; clicking the currently selected rating clears it to zero.
- Notes open a Fluent UI dialog; Save updates the image's notes.
- Metadata changes are **optimistic**. Failed PATCH calls currently only log an error; there is **no rollback, retry, or user-facing save failure** yet.
- Image clicks invoke the optional `onImageClicked` callback; full-size preview is **not implemented**.
- No tile selection, keyboard navigation design, virtualization, filtering/sorting, or save-status indicators have been implemented yet.
- Thumbnail URLs should ideally point to appropriately sized image variants. Large full-resolution images should not be downloaded just to display small tiles.
- If the frontend and Azure Functions are hosted on different origins, configure CORS or a suitable reverse proxy. Protect endpoints and image access according to the eventual authentication design.

## Running the frontend

In an existing Vite React/TypeScript project, install the Fluent UI dependencies:

```bash
npm install @fluentui/react-components@9.56 @fluentui/react-icons
npm run dev
```

Copy the `src` files from the prototype, or integrate its components into the existing application. The sample `App.tsx` points to `/api/images` and `/api/images/metadata`; provide real Azure endpoints or a development proxy/mock API. Production static files can be built using `npm run build` and are typically emitted to `dist/`.

## Backend direction

The backend is Azure Functions in **C# using the .NET 10 isolated worker**, without requiring ASP.NET Core Web API. The user wants granular control over HTTP endpoints and custom authentication. Azure SQL is the intended metadata store. Design backend DTOs and SQL schema to match or deliberately version the frontend contract. Never assume the example API is already deployed.

## Future work / likely next prompts

- Connect the grid to the actual Azure Function and SQL model.
- Implement authenticated image/thumbnail URLs and metadata updates.
- Add selectable tiles and full-resolution image preview.
- Add robust save/error handling and optional batching of rating/note changes.
- Add filters, sorting, and other triage controls without losing user edits.
- Refine responsive sizing, accessibility, and touch-device behavior.
- Consider virtualization only if image counts make rendering a full client-side page expensive.

## Guidance for assistants continuing this project

When proposing changes, provide complete TSX/CSS files when requested, preserve **class components without hooks**, use Fluent UI v9 APIs, and keep the **toolbar / scrollable viewport / tile component** boundaries. Remember: **visible rows set scroll height**, **tile size and browser width set columns**, and **images per page sets the client-side slice size**. Do not replace these three independent settings with a single page-size calculation.
