# Implementation Plan: Expense & Budget Visualizer

## Overview

Seven task groups build the app from bare scaffold through visual styling, data layer, validation, rendering, and final cross-browser verification. Each group maps to one or more requirements. Tasks within a group can be parallelized after their wave dependencies are met.

## Tasks

- [x] 1. Project scaffolding
  - [x] 1.1 Create the folder structure: `css/` and `js/` directories at the workspace root
    _Requirements: 6.3_
  - [x] 1.2 Create `index.html` with the semantic HTML skeleton — `<header>` (balance card), `<main class="grid-layout">` containing `.form-section`, `.chart-section`, and `.list-section` — and link `css/style.css`, the Chart.js CDN, and defer `js/app.js`
    _Requirements: 1.1, 6.3_

- [x] 2. CSS — base styles and Le Corbusier palette
  - [x] 2.1 Define CSS custom properties for the palette subset (background `#F5F0E8`, surface `#E8E0D0`, accent `#C8A951`, Food `#C0392B`, Transport `#2980B9`, Fun `#7D9B76`, text `#3D2B1F`)
    _Requirements: 6.1_
  - [x] 2.2 Implement CSS reset, base typography, and body background using palette variables
    _Requirements: 6.1, 6.5_
  - [x] 2.3 Style the balance card as a full-width prominent header element
    _Requirements: 3.1, 6.5_
  - [x] 2.4 Implement the two-column CSS Grid layout for desktop and single-column stack for mobile (≤640 px)
    _Requirements: 6.2_
  - [x] 2.5 Style the Input Form: field spacing, focus rings, submit button with accent color, inline error message
    _Requirements: 1.1, 1.3_
  - [x] 2.6 Style the Transaction List: scrollable container, each row with name/amount/category chip colored by category, and a delete button
    _Requirements: 2.2, 4.5_
  - [x] 2.7 Style the chart section and all empty-state messages
    _Requirements: 4.3_

- [x] 3. JavaScript — data layer
  - [x] 3.1 Implement `loadTransactions()`: parse JSON from `localStorage` key `ebv_transactions`; return `[]` on missing key or parse error
    _Requirements: 5.1_
  - [x] 3.2 Implement `saveTransactions(arr)`: JSON-serialize and write to `localStorage`; catch quota errors silently
    _Requirements: 5.2, 5.3_
  - [x] 3.3 Implement `addTransaction(name, amount, category)`: generate UUID via `crypto.randomUUID()`, push to array, call `saveTransactions`, call `renderAll`
    _Requirements: 1.2, 5.2_
  - [x] 3.4 Implement `deleteTransaction(id)`: filter array by id, call `saveTransactions`, call `renderAll`
    _Requirements: 2.3, 5.3_

- [x] 4. JavaScript — validation
  - [x] 4.1 Implement `validateForm()`: verify Item Name non-empty, Amount > 0, Category selected; return `{ valid, error }` without side effects
    _Requirements: 1.3_
  - [x] 4.2 Wire form `submit` event: call `validateForm()`; if invalid display `#form-error` and return early; if valid call `addTransaction` and clear all fields
    _Requirements: 1.2, 1.3, 1.4_

- [x] 5. JavaScript — rendering
  - [x] 5.1 Implement `renderBalance()`: sum all amounts, format as currency (e.g. `$12.50`), write to `#total-balance`; show `$0.00` when the array is empty
    _Requirements: 3.1, 3.2, 3.3_
  - [x] 5.2 Implement `renderList()`: rebuild `<ul id="transaction-list">` from the array newest-first; each `<li>` shows name, formatted amount, category chip, and a delete button wired to `deleteTransaction(id)`; toggle `#list-empty` visibility
    _Requirements: 2.1, 2.2, 2.3, 2.4_
  - [x] 5.3 Implement `renderChart()`: aggregate amounts by category; update the existing Chart.js instance's `data.datasets[0].data` and call `chart.update()`; toggle `#chart-empty` and canvas visibility when no transactions exist
    _Requirements: 4.1, 4.2, 4.3_
  - [x] 5.4 Implement `renderAll()` calling `renderBalance`, `renderList`, and `renderChart` in sequence
    _Requirements: 3.2, 4.2_

- [x] 6. JavaScript — chart initialization and boot
  - [x] 6.1 On `DOMContentLoaded`: create a Chart.js `Pie` instance on `#expense-chart` with Food/Transport/Fun segment colors from the Le Corbusier palette; store the reference in a module-level variable
    _Requirements: 4.1, 4.4, 4.5_
  - [x] 6.2 Call `loadTransactions()` then `renderAll()` on boot to restore persisted state into the UI
    _Requirements: 5.1_

- [x] 7. Cross-browser and responsive verification (manual)
  - [x] 7.1 Smoke-test all acceptance criteria in Chrome, Firefox, Edge, and Safari
    _Requirements: 7.1_
  - [x] 7.2 Test responsive layout at 320 px, 375 px, 768 px, and 1280 px viewport widths using browser DevTools
    _Requirements: 6.2, 7.1_
  - [x] 7.3 Verify persistence: add transactions → reload → confirm data survives; delete transactions → reload → confirm removals persist
    _Requirements: 5.1, 5.2, 5.3, 7.2_

## Notes

- Tasks 2.1–2.2 and 3.1–3.2 can proceed in parallel once 1.1 and 1.2 are complete.
- The Chart.js instance (task 6.1) must exist before `renderChart` (task 5.3) can be called at runtime; the boot sequence (task 6.2) ties them together.
- Manual verification (task group 7) is the final gate before the app is considered complete.
- Tasks 8–11 extend the existing files in place; no new files are created.

---

## Phase 2 Tasks — Currency, Theme, Sort, Limit

- [x] 8. Rupiah currency formatting
  - [x] 8.1 Add `formatRp(amount)` helper using `toLocaleString('id-ID')` to produce dot-separated thousands (e.g. `Rp150.000`); replace all previous `'Rp' + amount.toFixed(2)` calls in `renderBalance` and `renderList`
    _Requirements: 8.1, 8.2, 3.1_

- [x] 9. Dark / Light mode toggle
  - [x] 9.1 Add CSS custom properties for dark-mode palette under `[data-theme="dark"]` on `<html>`; apply smooth `transition` to `background-color` and `color` on `body`
    _Requirements: 9.5, 6.1_
  - [x] 9.2 Add theme toggle `<button id="theme-toggle">` to `<header>` with moon/sun emoji icon; wire `click` → `toggleTheme()` in JS
    _Requirements: 9.1, 9.2_
  - [x] 9.3 Implement `applyTheme(theme)`, `toggleTheme()`, and `loadTheme()` in JS; persist to `localStorage` key `ebv_theme`; call `loadTheme()` on `DOMContentLoaded` before first render
    _Requirements: 9.2, 9.3, 9.4_

- [x] 10. Sort transactions
  - [x] 10.1 Add `<select id="sort-select">` toolbar above `#transaction-list` with options Default/Amount High-Low/Amount Low-High/Category A-Z; style with `.list-toolbar` and `.sort-select` CSS classes
    _Requirements: 10.1_
  - [x] 10.2 Implement `getSortKey()` and `sortedTransactions(arr)` in JS; `sortedTransactions` returns a sorted shallow copy without mutating the source array; call it inside `renderList()`; wire `change` on `#sort-select` → `renderList()`
    _Requirements: 10.2, 10.3, 10.4, 10.5_

- [x] 11. Spending limit alert
  - [x] 11.1 Add `<input id="spending-limit">` with label to the form section in HTML; style with `.limit-control`, `.limit-label`, `.limit-input` CSS classes
    _Requirements: 11.1_
  - [x] 11.2 Implement `getLimit()`, `saveLimit()`, `loadLimit()` in JS; wire `input` event on `#spending-limit` → `saveLimit` + `renderList`; call `loadLimit()` on `DOMContentLoaded`
    _Requirements: 11.2, 11.3_
  - [x] 11.3 In `renderList()`, compare each transaction's `amount` against `getLimit()`; add class `over-limit` to the `<li>` and append `.over-limit-badge` span when exceeded; apply CSS `--color-over-limit-bg/border/badge` variables for light and dark modes
    _Requirements: 11.4, 11.5, 11.6, 11.7_

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1", "2.2", "3.1", "3.2"] },
    { "id": 3, "tasks": ["2.3", "2.4", "2.5", "2.6", "2.7", "3.3", "3.4"] },
    { "id": 4, "tasks": ["4.1", "4.2"] },
    { "id": 5, "tasks": ["5.1", "5.2", "5.3", "5.4"] },
    { "id": 6, "tasks": ["6.1", "6.2"] },
    { "id": 7, "tasks": ["7.1", "7.2", "7.3"] },
    { "id": 8, "tasks": ["8.1"] },
    { "id": 9, "tasks": ["9.1", "9.2", "9.3", "10.1", "10.2", "11.1", "11.2", "11.3"] }
  ]
}
```
