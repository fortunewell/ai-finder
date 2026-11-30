
(() => {
  'use strict';

  const tools = Array.isArray(window.AI_TOOLS)
    ? window.AI_TOOLS
    : [];

  let query = '';
  let category = 'all';
  let pricing = 'all';
  let sorting = 'az';
  let limit = 16;

  const $ = id => document.getElementById(id);

  const elements = {
    form: $('searchForm'),
    search: $('search'),
    categories: $('cats'),
    price: $('price'),
    sort: $('sort'),
    clear: $('clear'),
    summary: $('summary'),
    tools: $('tools'),
    count: $('count'),
    more: $('more'),
    empty: $('empty'),
    year: $('year')
  };

  const escapeHTML = value =>
    String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);

  const validTools = tools.filter(tool =>
    tool &&
    typeof tool.name === 'string' &&
    typeof tool.category === 'string' &&
    typeof tool.description === 'string'
  );

  function safeURL(value) {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol)
        ? url.href
        : '';
    } catch {
      return '';
    }
  }

  function renderCategories() {
    const categories = [
      ...new Set(validTools.map(tool => tool.category))
    ].sort((a, b) => a.localeCompare(b));

    elements.categories.innerHTML = categories.map(cat => {
      const selected = category === cat;

      const total = validTools.filter(
        tool => tool.category === cat
      ).length;

      return `
        <button
          type="button"
          class="cat ${selected ? 'active' : ''}"
          data-cat="${escapeHTML(cat)}"
          aria-pressed="${selected}"
        >
          <b>${escapeHTML(cat)}</b>
          <small>${total} tools</small>
        </button>
      `;
    }).join('');
  }

  function renderTools() {
    let results = validTools.filter(tool => {
      const matchesQuery = !query ||
        `${tool.name} ${tool.category} ${tool.description}`
          .toLowerCase()
          .includes(query);

      const matchesCategory =
        category === 'all' || tool.category === category;

      const matchesPrice =
        pricing === 'all' || tool.pricing === pricing;

      return matchesQuery && matchesCategory && matchesPrice;
    });

    results.sort((a, b) =>
      sorting === 'za'
        ? b.name.localeCompare(a.name)
        : a.name.localeCompare(b.name)
    );

    const visible = results.slice(0, limit);

    elements.tools.innerHTML = visible.map(tool => {
      const url = safeURL(tool.url);

      return `
        <article class="tool">
          <span class="tag">
            ${escapeHTML(tool.category)} ·
            ${escapeHTML(tool.pricing || 'Pricing unknown')}
          </span>

          <h3>${escapeHTML(tool.name)}</h3>

          <p>${escapeHTML(tool.description)}</p>

          ${
            url
              ? `<a href="${escapeHTML(url)}"
                   target="_blank"
                   rel="noopener noreferrer">
                   Visit website ↗
                 </a>`
              : '<span class="tag">Website link unavailable</span>'
          }
        </article>
      `;
    }).join('');

    elements.summary.textContent = query
      ? `Search results for "${query}"`
      : category === 'all'
        ? 'Browse our AI tool directory.'
        : `Tools in ${category}`;

    elements.count.textContent =
      `Showing ${visible.length} of ${results.length} tools`;

    elements.more.hidden = visible.length >= results.length;
    elements.empty.hidden = results.length > 0;
  }

  function render() {
    renderCategories();
    renderTools();
  }

  function resetFilters() {
    query = '';
    category = 'all';
    pricing = 'all';
    sorting = 'az';
    limit = 16;

    elements.search.value = '';
    elements.price.value = 'all';
    elements.sort.value = 'az';

    render();
  }

  // Search form
  elements.form.addEventListener('submit', event => {
    event.preventDefault();

    query = elements.search.value.toLowerCase().trim();
    limit = 16;

    render();
  });

  // Live search
  elements.search.addEventListener('input', event => {
    query = event.target.value.toLowerCase().trim();
    limit = 16;

    render();
  });

  // Category selection
  elements.categories.addEventListener('click', event => {
    const button = event.target.closest('[data-cat]');

    if (!button) return;

    category = category === button.dataset.cat
      ? 'all'
      : button.dataset.cat;

    limit = 16;

    render();
  });

  // Pricing filter
  elements.price.addEventListener('change', event => {
    pricing = event.target.value;
    limit = 16;

    render();
  });

  // Sorting
  elements.sort.addEventListener('change', event => {
    sorting = event.target.value;

    render();
  });

  // Clear filters
  elements.clear.addEventListener('click', resetFilters);

  // Load more tools
  elements.more.addEventListener('click', () => {
    limit += 16;

    renderTools();
  });

  // Automatic copyright year
  if (elements.year) {
    elements.year.textContent = new Date().getFullYear();
  }

  // Missing data protection
  if (!validTools.length) {
    elements.tools.textContent =
      'The AI tool directory is temporarily unavailable. Please try again later.';

    elements.count.textContent = '0 tools available';
    elements.more.hidden = true;
    elements.empty.hidden = false;

    return;
  }

  render();

})();
