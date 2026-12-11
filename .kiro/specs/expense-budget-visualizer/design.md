# Design Document

## Overview

The Expense & Budget Visualizer is a zero-dependency, single-page web application composed of three files: `index.html`, `css/style.css`, and `js/app.js`. Chart.js is loaded from a CDN. All state lives in `localStorage` under a single key and is reflected in the DOM on every mutation through a lightweight render loop.

**Key decisions:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State management | Single array in `localStorage`, re-rendered on every change | Simplest approach that satisfies persistence with no framework |
| Chart library | Chart.js 4 via CDN | Widely supported, declarative API, no build step |
| Color system | Le Corbusier 32-color palette subset | Satisfies NFR-3; five colors cover three categories plus background/text |
| Layout | CSS Grid + Flexbox | Native, no library required; responsive without media-query overload |
| Transaction ID | `crypto.randomUUID()` | Zero-collision, available in all modern browsers |

---

## Architecture

```mermaid
flowchart TD
    subgraph Browser
        HTML[index.html]
        CSS[css/style.css]
        JS[js/app.js]
        LS[(localStorage)]
        CDN[Chart.js CDN]
    end

    HTML -->|links| CSS
    HTML -->|links| CDN
    HTML -->|deferred script| JS
    JS -->|read/write| LS
    JS -->|DOM mutations| HTML
    CDN -->|Chart constructor| JS
```

The app boots in a single `DOMContentLoaded` handler. From that point on the data flow is:

1. User gesture (form submit or delete click)
2. `addTransaction()` / `deleteTransaction()` mutates the in-memory array
3. `saveTransactions()` writes the array to `localStorage`
4. `renderAll()` calls `renderBalance()`, `renderList()`, `renderChart()`

---

## Components and Interfaces

### HTML Structure (`index.html`)

```
<body>
  <div class="app-wrapper">
    <header>
      <h1>Expense Tracker</h1>
      <div class="balance-card">
        <span id="total-balance">$0.00</span>
      </div>
    </header>

    <main class="grid-layout">
      <section class="form-section">
        <form id="transaction-form">
          <input id="item-name" type="text" placeholder="Item name" />
          <input id="item-amount" type="number" min="0.01" step="0.01" />
          <select id="item-category">
            <option value="">Select category</option>
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Fun">Fun</option>
          </select>
          <button type="submit">Add</button>
        </form>
        <p id="form-error" class="error hidden"></p>
      </section>

      <section class="chart-section">
        <canvas id="expense-chart"></canvas>
        <p id="chart-empty" class="hidden">No data yet</p>
      </section>

      <section class="list-section">
        <ul id="transaction-list"></ul>
        <p id="list-empty" class="hidden">No transactions yet</p>
      </section>
    </main>
  </div>
</body>
```

### JavaScript Module (`js/app.js`)

All logic lives in one IIFE to avoid polluting the global scope.

#### Data model

```js
// Stored under localStorage key "ebv_transactions"
[
  {
    id: "uuid-v4-string",
    name: "string",          // Item Name
    amount: 12.50,           // positive float
    category: "Food"         // "Food" | "Transport" | "Fun"
  }
]
```

#### Public functions (called from event handlers)

| Function | Signature | Description |
|----------|-----------|-------------|
| `loadTransactions` | `() → Transaction[]` | Reads and parses localStorage; returns `[]` on error |
| `saveTransactions` | `(arr: Transaction[]) → void` | JSON-serializes array to localStorage |
| `addTransaction` | `(name, amount, category) → void` | Validates, creates record, saves, renders |
| `deleteTransaction` | `(id: string) → void` | Filters array by id, saves, renders |
| `renderAll` | `() → void` | Calls balance, list, and chart renderers |
| `renderBalance` | `() → void` | Sums amounts, formats as currency, updates DOM |
| `renderList` | `() → void` | Rebuilds `<ul>` from transactions array |
| `renderChart` | `() → void` | Aggregates by category, updates Chart.js instance |
| `validateForm` | `() → { valid: boolean, error: string }` | Returns validation result without side effects |

#### Chart lifecycle

A single `Chart` instance is created on `DOMContentLoaded` and stored in a module-level variable. `renderChart()` mutates `chart.data` and calls `chart.update()` rather than destroying and recreating, preventing flicker.

---

## Data Models

### Transaction (runtime + persisted)

```ts
interface Transaction {
  id: string;        // crypto.randomUUID()
  name: string;      // 1–100 chars, trimmed
  amount: number;    // > 0, stored as float
  category: "Food" | "Transport" | "Fun";
}
```

### CategoryTotals (derived, not persisted)

```ts
interface CategoryTotals {
  Food: number;
  Transport: number;
  Fun: number;
}
```

### LocalStorage layout

| Key | Value |
|-----|-------|
| `ebv_transactions` | JSON array of `Transaction` objects |

---

## Visual Design

### Le Corbusier Palette Subset

| Role | Color Name | Hex |
|------|-----------|-----|
| Background | Blanc pur | `#F5F0E8` |
| Surface / card | Gris clair | `#E8E0D0` |
| Primary accent | Ocre jaune | `#C8A951` |
| Food category | Rouge vermillon | `#C0392B` |
| Transport category | Bleu outremer | `#2980B9` |
| Fun category | Vert sauge | `#7D9B76` |
| Text / headings | Brun foncé | `#3D2B1F` |

### Layout (CSS Grid)

```
┌────────────────────────────────────────────┐
│  header: balance card (full width)         │
├─────────────────────┬──────────────────────┤
│  form-section       │  chart-section       │
│  (input form)       │  (pie chart)         │
├─────────────────────┴──────────────────────┤
│  list-section (transaction list, full width)│
└────────────────────────────────────────────┘
Mobile (<640px): single column, chart below form
```

---

## Error Handling

| Scenario | Handling |
|----------|---------|
| Empty field on form submit | Inline `#form-error` message; form not submitted |
| Non-positive amount | Same inline error |
| `localStorage` parse error on load | Catch block resets to `[]`; no crash |
| `localStorage` write failure (quota) | Caught silently; UI still updates in memory |
| Chart.js CDN unavailable | Canvas remains hidden; app still functions for list/balance |

---

## Testing Strategy

This project is a single-page UI app with no build tooling (TC-1) and no test setup required (NFR-1). Automated unit tests are therefore out of scope. Quality is verified through:

- **Manual smoke tests**: each acceptance criterion exercised in Chrome, Firefox, Edge, and Safari
- **Responsive check**: browser DevTools mobile emulator at 320 px, 375 px, 768 px, and 1280 px
- **Persistence check**: add transactions, reload page, confirm data survives; delete transactions, reload, confirm removals persist

Property-based testing is not applicable here: the behavior is UI rendering and side-effect-only storage, neither of which yields meaningful algebraic properties to verify automatically.

---

## Correctness Properties

The app's behavior is dominated by DOM rendering and `localStorage` side effects. Property-based testing is not applied; correctness is verified through the manual smoke-test and browser-compatibility procedures in the Testing Strategy section.

### Property 1: Balance equals sum of all transaction amounts

For any set of transactions stored, the displayed Total Balance must equal the arithmetic sum of all individual transaction amounts.

**Validates: Requirements 3.1, 3.2, 3.3**
