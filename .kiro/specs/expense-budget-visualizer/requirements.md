# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-friendly, single-page web application that lets users record daily spending, review transaction history, monitor their running total balance, and understand spending patterns through a category-based pie chart. The app runs entirely in the browser using HTML, CSS, and vanilla JavaScript, with data persisted via the LocalStorage API so no backend or account is needed.

Amounts are displayed in Indonesian Rupiah (Rp) with thousands separators (e.g. Rp150.000). The app includes a dark/light mode toggle, a sort control for the transaction list, and a configurable per-transaction spending-limit alert.

## Glossary

| Term | Definition |
|------|-----------|
| **App** | The Expense & Budget Visualizer single-page web application |
| **Transaction** | A single recorded spending entry comprising a name, amount, and category |
| **Category** | One of the three fixed spending buckets: Food, Transport, or Fun |
| **Balance** | The running sum of all transaction amounts currently stored in LocalStorage; displayed as a negative (expense) total |
| **Transaction List** | The scrollable UI panel that displays all saved transactions |
| **Pie Chart** | The circular chart rendered via Chart.js that shows each category's share of total spending |
| **LocalStorage** | The browser-native key-value store used for client-side data persistence |
| **Input Form** | The UI form through which the user enters a new transaction |
| **Le Corbusier Palette** | The curated set of architectural colors used as the visual design system |
| **Dark Mode** | An alternative color scheme using dark backgrounds and light text |
| **Light Mode** | The default color scheme using warm light backgrounds and dark text |
| **Theme** | The active color scheme (Dark or Light Mode) |
| **Spending Limit** | A per-transaction numeric threshold above which a transaction is visually flagged |
| **Over-Limit Badge** | A small visual indicator on a transaction row that exceeds the Spending Limit |
| **Sort Order** | The sequence in which transactions are displayed in the Transaction List |

---

## Requirements

### Requirement 1: Transaction Input Form

**User Story:** As a user, I want to enter a transaction's name, amount, and category through a simple form so that I can record my daily spending quickly.

#### Acceptance Criteria

1.1 THE App SHALL render an Input Form containing exactly three fields: Item Name (text), Amount (numeric), and Category (dropdown with options Food, Transport, and Fun).

1.2 WHEN the user submits the Input Form with all fields filled and a valid positive numeric Amount, THE App SHALL add the transaction to LocalStorage and display it in the Transaction List without reloading the page.

1.3 IF the user submits the Input Form with any field empty or the Amount field containing a non-positive value, THEN THE App SHALL display an inline validation error message and SHALL NOT save the transaction.

1.4 WHEN a transaction is successfully saved, THE App SHALL clear all Input Form fields so the form is ready for the next entry.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see all my recorded transactions in a scrollable list with the ability to remove individual entries so that I can review and correct my spending history.

#### Acceptance Criteria

2.1 THE App SHALL display all saved transactions in a scrollable Transaction List ordered from most-recent to oldest.

2.2 THE App SHALL show the Item Name, Amount, and Category label for every transaction in the Transaction List.

2.3 WHEN the user clicks the delete control for a transaction, THE App SHALL remove that transaction from LocalStorage and from the Transaction List immediately.

2.4 WHILE the Transaction List contains no transactions, THE App SHALL display an empty-state message indicating no transactions have been recorded.

---

### Requirement 3: Total Balance Display

**User Story:** As a user, I want to see my total spending balance at the top of the screen so that I can know at a glance how much I have spent.

#### Acceptance Criteria

3.1 THE App SHALL display the Total Balance as a prominent heading at the top of the viewport, formatted as Indonesian Rupiah (Rp) with thousands separators (e.g. Rp150.000).

3.2 WHEN a transaction is added or deleted, THE App SHALL recalculate and update the Total Balance display immediately without a page reload.

3.3 WHILE the Transaction List contains no transactions, THE App SHALL display the Total Balance as zero.

---

### Requirement 4: Category Pie Chart

**User Story:** As a user, I want to see a pie chart that breaks down my spending by category so that I can understand where my money is going.

#### Acceptance Criteria

4.1 THE App SHALL render a Pie Chart that shows the proportional spending for each Category that has at least one transaction.

4.2 WHEN a transaction is added or deleted, THE App SHALL update the Pie Chart immediately to reflect the new category totals.

4.3 WHILE no transactions exist, THE App SHALL display a placeholder or empty state in place of the Pie Chart.

4.4 THE App SHALL use Chart.js (loaded via CDN) to render the Pie Chart.

4.5 THE App SHALL assign a distinct Le Corbusier Palette color to each Category (Food, Transport, Fun) and use those colors consistently in both the Pie Chart and the Transaction List category labels.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved between browser sessions so that my spending history is not lost when I close or refresh the page.

#### Acceptance Criteria

5.1 WHEN the App loads, THE App SHALL read all previously saved transactions from LocalStorage and render them in the Transaction List and Pie Chart.

5.2 WHEN a transaction is added, THE App SHALL write the updated transaction list to LocalStorage before updating the UI.

5.3 WHEN a transaction is deleted, THE App SHALL write the updated transaction list to LocalStorage before updating the UI.

---

### Requirement 6: Visual Design

**User Story:** As a user, I want the app to look clean, aesthetic, and mobile-friendly so that it is pleasant to use on any device.

#### Acceptance Criteria

6.1 THE App SHALL apply the Le Corbusier color palette as the primary design system for backgrounds, text, accents, and chart segments.

6.2 THE App SHALL be fully responsive and usable on viewports from 320 px wide up to desktop widths.

6.3 THE App SHALL use a single CSS file located at `css/style.css` and a single JavaScript file located at `js/app.js`.

6.4 THE App SHALL load and render all visible content in under 3 seconds on a standard broadband connection.

6.5 THE App SHALL present a clear visual hierarchy with the Total Balance most prominent, the Input Form and Transaction List secondary, and the Pie Chart as a supporting visual.

---

### Requirement 8: Rupiah Currency Formatting

**User Story:** As a user, I want all monetary amounts displayed in Indonesian Rupiah so that figures are easy to read in my local context.

#### Acceptance Criteria

8.1 THE App SHALL format every displayed amount as Rupiah using the prefix `Rp` followed by the integer value with thousands separators (dot-separated groups of three, per Indonesian locale), for example `Rp150.000`.

8.2 THE App SHALL store transaction amounts as plain numeric values internally so that sort comparisons and limit checks operate on raw numbers, not formatted strings.

---

### Requirement 9: Dark / Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light color schemes so that the app is comfortable to use in any lighting condition.

#### Acceptance Criteria

9.1 THE App SHALL display a toggle button in the header that switches between Light Mode and Dark Mode.

9.2 WHEN the user clicks the theme toggle button, THE App SHALL apply the selected Theme immediately without a page reload.

9.3 WHEN the App loads, THE App SHALL restore the last saved Theme from LocalStorage and apply it before the first render.

9.4 IF no Theme preference has been saved, THEN THE App SHALL default to Light Mode.

9.5 THE App SHALL keep all text, borders, and interactive controls readable and accessible in both Light Mode and Dark Mode.

---

### Requirement 10: Sort Transactions

**User Story:** As a user, I want to re-order the transaction list by amount or category so that I can find or compare entries quickly.

#### Acceptance Criteria

10.1 THE App SHALL display a sort control above the Transaction List with options: Default (Newest), Amount: High to Low, Amount: Low to High, and Category (A–Z).

10.2 WHEN the user changes the Sort Order, THE App SHALL re-render the Transaction List in the selected order immediately without a page reload.

10.3 THE App SHALL sort by raw numeric amount when the Sort Order is amount-based, and by locale-aware alphabetical order when the Sort Order is Category (A–Z).

10.4 THE App SHALL NOT mutate or delete any saved transaction records when sorting; only the display order changes.

10.5 WHILE the Sort Order is Default (Newest), THE App SHALL display transactions from most-recent to oldest.

---

### Requirement 11: Spending Limit Alert

**User Story:** As a user, I want to set a per-transaction spending threshold so that I can immediately see which individual transactions are unusually high.

#### Acceptance Criteria

11.1 THE App SHALL display an input field in the form section where the user can enter a numeric Spending Limit in Rupiah.

11.2 WHEN the user sets a Spending Limit, THE App SHALL save the value to LocalStorage so it persists across page reloads.

11.3 WHEN the App loads, THE App SHALL restore the saved Spending Limit and apply it to the Transaction List.

11.4 WHILE a Spending Limit is set and a transaction's amount exceeds that limit, THE App SHALL apply a warning background tint and a left accent border to that transaction row.

11.5 WHILE a Spending Limit is set and a transaction's amount exceeds that limit, THE App SHALL display an Over-Limit Badge on that transaction row.

11.6 THE App SHALL keep all over-limit transaction text readable in both Light Mode and Dark Mode.

11.7 IF the Spending Limit input is empty or zero, THEN THE App SHALL remove all over-limit highlights from the Transaction List.

**User Story:** As a user, I want the app to work in any modern browser so that I am not restricted to a specific platform.

#### Acceptance Criteria

7.1 THE App SHALL function correctly in the current stable releases of Chrome, Firefox, Edge, and Safari without polyfills or browser-specific workarounds.

7.2 THE App SHALL operate as a standalone web app opened directly from the file system (file:// protocol) with no backend server.

---

### Requirement 7: Browser Compatibility

**User Story:** As a user, I want the app to work in any modern browser so that I am not restricted to a specific platform.

#### Acceptance Criteria

7.1 THE App SHALL function correctly in the current stable releases of Chrome, Firefox, Edge, and Safari without polyfills or browser-specific workarounds.

7.2 THE App SHALL operate as a standalone web app opened directly from the file system (file:// protocol) with no backend server.
