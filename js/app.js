(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // localStorage keys
  // ---------------------------------------------------------------------------
  var LS_KEY       = 'ebv_transactions';
  var LS_THEME_KEY = 'ebv_theme';
  var LS_LIMIT_KEY = 'ebv_spending_limit';

  /** In-memory working copy of the transaction array. Initialised on boot. */
  var transactions = [];

  // ---------------------------------------------------------------------------
  // Currency formatting — Rupiah with thousands separators
  // ---------------------------------------------------------------------------

  /**
   * Formats a numeric amount as Indonesian Rupiah.
   * e.g. 150000 → "Rp150.000"   (no decimal cents for IDR)
   * e.g. 1500   → "Rp1.500"
   * @param {number} amount
   * @returns {string}
   */
  function formatRp(amount) {
    // Math.round keeps the value an integer — IDR has no sub-unit cents in display
    var rounded = Math.round(amount);
    // toLocaleString with id-ID locale produces "150.000" (dot as thousands sep)
    var formatted = rounded.toLocaleString('id-ID');
    return 'Rp' + formatted;
  }

  // ---------------------------------------------------------------------------
  // Theme (Dark / Light Mode)
  // ---------------------------------------------------------------------------

  /**
   * Applies the theme to <html> and updates the toggle button icon.
   * @param {'light'|'dark'} theme
   */
  function applyTheme(theme) {
    var root   = document.documentElement;
    var btn    = document.getElementById('theme-toggle');
    var icon   = btn ? btn.querySelector('.theme-icon') : null;

    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
      if (icon) icon.textContent = '☀️';
      if (btn)  btn.setAttribute('aria-label', 'Switch to light mode');
    } else {
      root.removeAttribute('data-theme');
      if (icon) icon.textContent = '🌙';
      if (btn)  btn.setAttribute('aria-label', 'Switch to dark mode');
    }
  }

  /**
   * Toggles theme between light and dark, persists to localStorage.
   */
  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme');
    var next    = current === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(LS_THEME_KEY, next); } catch (_e) {}
    applyTheme(next);
  }

  /**
   * Loads the saved theme on boot (defaults to light).
   */
  function loadTheme() {
    var saved = null;
    try { saved = localStorage.getItem(LS_THEME_KEY); } catch (_e) {}
    applyTheme(saved === 'dark' ? 'dark' : 'light');
  }

  // ---------------------------------------------------------------------------
  // Spending limit
  // ---------------------------------------------------------------------------

  /**
   * Returns the current numeric spending limit, or 0 if unset.
   * @returns {number}
   */
  function getLimit() {
    var inputEl = document.getElementById('spending-limit');
    if (!inputEl) return 0;
    var val = parseFloat(inputEl.value);
    return isNaN(val) || val <= 0 ? 0 : val;
  }

  /**
   * Saves the spending-limit value to localStorage.
   * @param {string} rawValue
   */
  function saveLimit(rawValue) {
    try { localStorage.setItem(LS_LIMIT_KEY, rawValue); } catch (_e) {}
  }

  /**
   * Loads the saved spending-limit value into the input on boot.
   */
  function loadLimit() {
    var saved = null;
    try { saved = localStorage.getItem(LS_LIMIT_KEY); } catch (_e) {}
    if (saved !== null) {
      var inputEl = document.getElementById('spending-limit');
      if (inputEl) inputEl.value = saved;
    }
  }

  // ---------------------------------------------------------------------------
  // Sort
  // ---------------------------------------------------------------------------

  /**
   * Returns the currently selected sort key.
   * @returns {'default'|'amount-desc'|'amount-asc'|'category-az'}
   */
  function getSortKey() {
    var el = document.getElementById('sort-select');
    return el ? el.value : 'default';
  }

  /**
   * Returns a sorted shallow copy of the transactions array according to
   * the current sort selection. Never mutates the source array.
   * @param {Array} arr
   * @returns {Array}
   */
  function sortedTransactions(arr) {
    var copy = arr.slice();
    var key  = getSortKey();

    if (key === 'amount-desc') {
      copy.sort(function (a, b) { return b.amount - a.amount; });
    } else if (key === 'amount-asc') {
      copy.sort(function (a, b) { return a.amount - b.amount; });
    } else if (key === 'category-az') {
      copy.sort(function (a, b) { return a.category.localeCompare(b.category); });
    } else {
      // 'default' — newest first (reverse insertion order)
      copy.reverse();
    }

    return copy;
  }

  // ---------------------------------------------------------------------------
  // Data layer
  // ---------------------------------------------------------------------------

  /**
   * Reads the transaction array from localStorage.
   * Returns [] if the key is missing or the stored JSON is malformed.
   * @returns {Array<{id: string, name: string, amount: number, category: string}>}
   */
  function loadTransactions() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw === null) return [];
      return JSON.parse(raw);
    } catch (_e) {
      return [];
    }
  }

  /**
   * Writes the transaction array to localStorage.
   * Silently catches any write errors (e.g. quota exceeded).
   * @param {Array} arr
   */
  function saveTransactions(arr) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(arr));
    } catch (_e) {}
  }

  /**
   * Creates a new transaction, persists the updated array, and refreshes the UI.
   * Requirement 1.2 / 5.2
   * @param {string} name
   * @param {number} amount
   * @param {string} category
   */
  function addTransaction(name, amount, category) {
    var transaction = {
      id: crypto.randomUUID(),
      name: name,
      amount: amount,
      category: category,
    };
    transactions.push(transaction);
    saveTransactions(transactions);
    renderAll();
  }

  /**
   * Removes the transaction with the given id, persists, and refreshes the UI.
   * Requirement 2.3 / 5.3
   * @param {string} id
   */
  function deleteTransaction(id) {
    transactions = transactions.filter(function (t) { return t.id !== id; });
    saveTransactions(transactions);
    renderAll();
  }

  // ---------------------------------------------------------------------------
  // Validation
  // ---------------------------------------------------------------------------

  /**
   * Pure validation — no side effects.
   * Requirement 1.3
   * @returns {{ valid: boolean, error: string }}
   */
  function validateForm() {
    var name      = document.getElementById('item-name').value.trim();
    var amountRaw = document.getElementById('item-amount').value;
    var category  = document.getElementById('item-category').value;

    if (name === '') {
      return { valid: false, error: 'Item name is required.' };
    }

    var amount = parseFloat(amountRaw);
    if (amountRaw === '' || isNaN(amount) || amount <= 0) {
      return { valid: false, error: 'Amount must be a positive number.' };
    }

    if (category === '') {
      return { valid: false, error: 'Please select a category.' };
    }

    return { valid: true, error: '' };
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------

  /**
   * Sums all transaction amounts and writes the formatted Rupiah total to
   * #total-balance. Shows "Rp0" when the transactions array is empty.
   * Requirement 3.1 / 3.2 / 3.3
   */
  function renderBalance() {
    var total = transactions.reduce(function (sum, t) {
      return sum + t.amount;
    }, 0);
    document.getElementById('total-balance').textContent = formatRp(total);
  }

  /**
   * Rebuilds the transaction list, applying the current sort order and
   * highlighting any item that exceeds the spending limit.
   * Requirement 2.1 / 2.2 / 2.3 / 2.4
   */
  function renderList() {
    var listEl  = document.getElementById('transaction-list');
    var emptyEl = document.getElementById('list-empty');

    listEl.innerHTML = '';

    if (transactions.length === 0) {
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');

    var categoryColors = {
      Food:      '#C0392B',
      Transport: '#2980B9',
      Fun:       '#7D9B76',
    };

    var limit   = getLimit();
    var ordered = sortedTransactions(transactions);

    ordered.forEach(function (t) {
      var overLimit = limit > 0 && t.amount > limit;

      var li = document.createElement('li');
      li.className = 'transaction-item' + (overLimit ? ' over-limit' : '');
      li.dataset.id = t.id;

      // Name
      var nameEl = document.createElement('span');
      nameEl.className = 'transaction-name';
      nameEl.textContent = t.name;

      // Amount
      var amountEl = document.createElement('span');
      amountEl.className = 'transaction-amount';
      amountEl.textContent = formatRp(t.amount);

      // Category chip
      var chipEl = document.createElement('span');
      chipEl.className = 'category-chip';
      chipEl.textContent = t.category;
      chipEl.style.backgroundColor = categoryColors[t.category] || '#888';

      // Over-limit badge
      if (overLimit) {
        var badgeEl = document.createElement('span');
        badgeEl.className = 'over-limit-badge';
        badgeEl.textContent = 'Over Limit';
        li.appendChild(nameEl);
        li.appendChild(amountEl);
        li.appendChild(chipEl);
        li.appendChild(badgeEl);
      } else {
        li.appendChild(nameEl);
        li.appendChild(amountEl);
        li.appendChild(chipEl);
      }

      // Delete button
      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.type = 'button';
      deleteBtn.textContent = '×';
      deleteBtn.setAttribute('aria-label', 'Delete ' + t.name);
      deleteBtn.addEventListener('click', function () {
        deleteTransaction(t.id);
      });
      li.appendChild(deleteBtn);

      listEl.appendChild(li);
    });
  }

  /** Module-level Chart.js instance. Set on DOMContentLoaded. */
  var chart = null;

  /**
   * Aggregates amounts by category and refreshes the Chart.js pie chart.
   * Requirement 4.1 / 4.2 / 4.3
   */
  function renderChart() {
    var canvasEl = document.getElementById('expense-chart');
    var emptyEl  = document.getElementById('chart-empty');

    if (transactions.length === 0) {
      canvasEl.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      if (chart) {
        chart.data.datasets[0].data = [0, 0, 0];
        chart.update();
      }
      return;
    }

    canvasEl.classList.remove('hidden');
    emptyEl.classList.add('hidden');

    if (!chart) return;

    var totals = { Food: 0, Transport: 0, Fun: 0 };
    transactions.forEach(function (t) {
      if (totals.hasOwnProperty(t.category)) {
        totals[t.category] += t.amount;
      }
    });

    chart.data.datasets[0].data = [totals.Food, totals.Transport, totals.Fun];
    chart.update();
  }

  /**
   * Calls all three renderers in sequence after every state mutation.
   * Requirement 3.2 / 4.2
   */
  function renderAll() {
    renderBalance();
    renderList();
    renderChart();
  }

  // ---------------------------------------------------------------------------
  // Boot — DOMContentLoaded
  // ---------------------------------------------------------------------------

  document.addEventListener('DOMContentLoaded', function () {
    // Apply persisted theme before first paint
    loadTheme();

    var form       = document.getElementById('transaction-form');
    var nameEl     = document.getElementById('item-name');
    var amountEl   = document.getElementById('item-amount');
    var categoryEl = document.getElementById('item-category');
    var errorEl    = document.getElementById('form-error');
    var themeBtn   = document.getElementById('theme-toggle');
    var sortSel    = document.getElementById('sort-select');
    var limitInput = document.getElementById('spending-limit');

    // Theme toggle
    themeBtn.addEventListener('click', toggleTheme);

    // Sort change — re-render list only (data unchanged)
    sortSel.addEventListener('change', renderList);

    // Spending limit — persist and re-render list to apply/remove highlights
    limitInput.addEventListener('input', function () {
      saveLimit(limitInput.value);
      renderList();
    });

    // Load persisted limit value
    loadLimit();

    // ---------------------------------------------------------------------------
    // Chart initialisation (Requirement 4.1 / 4.4 / 4.5)
    // ---------------------------------------------------------------------------
    chart = new Chart(document.getElementById('expense-chart'), {
      type: 'pie',
      data: {
        labels: ['Food', 'Transport', 'Fun'],
        datasets: [{
          data: [0, 0, 0],
          backgroundColor: ['#C0392B', '#2980B9', '#7D9B76'],
          borderWidth: 0.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });

    // Restore persisted state then render (Req 5.1)
    transactions = loadTransactions();
    renderAll();

    // ---------------------------------------------------------------------------
    // Form submit handler
    // ---------------------------------------------------------------------------
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var result = validateForm();

      if (!result.valid) {
        errorEl.textContent = result.error;
        errorEl.classList.remove('hidden');
        return;
      }

      var name     = nameEl.value.trim();
      var amount   = parseFloat(amountEl.value);
      var category = categoryEl.value;

      addTransaction(name, amount, category);

      nameEl.value     = '';
      amountEl.value   = '';
      categoryEl.value = '';
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    });
  });

})();
