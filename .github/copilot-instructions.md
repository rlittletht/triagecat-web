# TriageCat — Copilot Instructions

## Project architecture

TriageCat is a photo-triage application consisting of:

- React 18.2 and TypeScript frontend, built with Vite.
- Fluent UI `@fluentui/react-components` v9.56.
- C# Azure Functions using the .NET 10 isolated worker.
- Azure SQL database.
- Azure Blob Storage for images and thumbnails.

## React conventions

- Always use React class components.
- Do not use functional components with hooks for application components.
- Use `this.state`, `this.setState`, and React lifecycle methods.
- When hooks are unavoidable, use the project's `withUseHooks` higher-order component to inject their results as props.
- Use Fluent UI v9 components rather than Fluent UI v8.
- Use TypeScript interfaces for component props and state.
- In auth UI, determine whether to show login using `userEmail === undefined`, not a separate `showLoginLink` flag.
- Store ImageZoom transformation UI state in `state.transformations` (TransformationEx), not in `rotateImage180` or `brightnessGamma` fields.

## C# conventions

- Use PascalCase for C# types, properties, methods, and other applicable members.
- Exception: JSON wire types in `Types/Wire/` preserve camelCase member names.
- Target .NET 10.
- Use Azure Functions isolated worker, without ASP.NET Core integration.
- Follow existing HTTP endpoint and authentication patterns.
- Keep WebApiInterop generic; perform response type conversions in specific TtApi API classes on an API-by-API basis.

## Image grid

- Retrieve the entire image metadata manifest from the Azure Function when the page loads.
- Load actual image thumbnails on demand.
- Use a responsive CSS Grid that fills rows according to the available browser width.
- Allow the user to configure tile size and visible row count.
- Keep the pagination toolbar outside the scrolling image viewport.
- Implement client-side pagination independently of the viewport height.
- Implement each image tile as a separate React class component.
- Support image rating and notes controls overlaid on each tile.
- Preserve image metadata and ratings across page changes and layout changes.

## General development requirements

- Prefer modifications consistent with existing architecture over introducing new frameworks.
- Maintain separation between UI components, service access, and data types.
- Use async/await for asynchronous operations.
- Avoid unnecessary dependencies.
- Preserve compatibility with the existing project.
- Consult the root README.md for additional project architecture and implementation details.
