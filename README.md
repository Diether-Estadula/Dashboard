# Northstar Dashboard

A responsive sample storefront dashboard built with Vue 3, TypeScript, Vite, and Bootstrap 5.

## Getting started

```sh
npm install
npm run dev
```

Run `npm run build` to type-check and create a production build.

## Vue DevTools

Start the dev server with `npm run dev`, open the Vue DevTools panel, enable the component inspector, and click a component in the page to open its source in VS Code. DevTools and the component inspector are enabled only during development.

## Project structure

- `src/components/global/` — reusable layout, navigation, avatar, dropdown, table, and notification components
- `src/features/overview/` — overview page, chart, recent orders, and related styles
- `src/features/orders/` — orders page, sample order type, loading skeleton, and styles
- `src/features/products/` — product page, product components, product type, and styles
- `src/features/users/` — user management page, account components, user type, and styles
- `src/composables/` — shared Vue composables
- `src/styles/main.css` — global styles and theme tokens

Each feature keeps its page-specific components, styles, and types together. Reusable components and their shared styles are kept separately in `src/components/global/`.

Routes and page labels are registered in `src/router.ts`; each feature view is rendered inside the shared layout.

## Styling

Global styles and theme tokens are in `src/styles/main.css`. Update `--color-primary`, `--color-accent`, or the surface, text, and semantic color tokens there to customize the palette. Feature styles live alongside their pages in each feature’s `styles/` folder; shared component styles live in `src/components/global/styles/`.
