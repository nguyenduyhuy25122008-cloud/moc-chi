(() => {
  'use strict';
  const STORAGE_KEY = 'moc-chi-data-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const monthKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const offsetDateKey = days => { const d = new Date(); d.setDate(d.getDate() + days); return dateKey(d); };
  const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const money = value => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value) || 0);
  const number = value => new Intl.NumberFormat('vi-VN').format(Number(value) || 0);
  const prettyDate = value => {
    if (!value) return '';
    const [y, m, d] = value.split('-').map(Number);
    return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
  };
  const fullWeekdayLabel = value => {
    const names = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return `${names[new Date(value + 'T12:00:00').getDay()]}, ${prettyDate(value)}`;
  };

  const defaultCategories = [
    { id: 'e-food', type: 'expense', name: 'Ăn uống', icon: '🍽️', color: '#D9A66B' },
    { id: 'e-daily', type: 'expense', name: 'Chi tiêu hàng ngày', icon: '🧴', color: '#36B875' },
    { id: 'e-clothes', type: 'expense', name: 'Quần áo', icon: '👕', color: '#5476B5' },
    { id: 'e-beauty', type: 'expense', name: 'Mỹ phẩm', icon: '💄', color: '#D95E9D' },
    { id: 'e-social', type: 'expense', name: 'Phí giao lưu', icon: '🥂', color: '#D8C53D' },
    { id: 'e-health', type: 'expense', name: 'Y tế', icon: '💊', color: '#71A58A' },
    { id: 'e-study', type: 'expense', name: 'Giáo dục', icon: '📚', color: '#D86A78' },
    { id: 'e-electric', type: 'expense', name: 'Tiền điện', icon: '🚰', color: '#35BBD0' },
    { id: 'e-transport', type: 'expense', name: 'Đi lại', icon: '🚆', color: '#A47A55' },
    { id: 'e-phone', type: 'expense', name: 'Phí liên lạc', icon: '📱', color: '#777777' },
    { id: 'e-rent', type: 'expense', name: 'Tiền nhà', icon: '🏠', color: '#E6AA36' },
    { id: 'e-hair', type: 'expense', name: 'Tóc', icon: '⭐', color: '#D986B4' },
    { id: 'e-entertain', type: 'expense', name: 'Vui chơi', icon: '🎮', color: '#59C9C5' },
    { id: 'e-personal', type: 'expense', name: 'Đồ dùng cá nhân', icon: '🛒', color: '#36B875' },
    { id: 'e-delivery', type: 'expense', name: 'Giao hàng', icon: '🚕', color: '#777777' },
    { id: 'e-shopping', type: 'expense', name: 'Mua sắm', icon: '🛍️', color: '#C18BA8' },
    { id: 'e-bills', type: 'expense', name: 'Hóa đơn', icon: '🧾', color: '#8D9B83' },
    { id: 'e-other', type: 'expense', name: 'Khác', icon: '🌸', color: '#929A96' },
    { id: 'i-salary', type: 'income', name: 'Lương', icon: '💼', color: '#6F9B79' },
    { id: 'i-allowance', type: 'income', name: 'Tiền phụ cấp', icon: '💵', color: '#83A7A0' },
    { id: 'i-gift', type: 'income', name: 'Quà tặng', icon: '🎁', color: '#C69A70' },
    { id: 'i-other', type: 'income', name: 'Thu nhập khác', icon: '✨', color: '#A18BC4' }
  ];

  const seed = () => ({ version: 1, categories: defaultCategories.map(x => ({ ...x })), transactions: [], settings: { theme: 'light' } });
  let state = loadState();
  let activeView = 'entry';
  let entryType = 'expense';
  let entryCategoryId = '';
  let entryDate = dateKey();
  let entryNote = '';
  let entryAmountExpression = '';
  let entryCalculatorVisible = false;
  let lastCalendarTap = { date: '', time: 0 };
  let selectedMonth = monthKey();
  let calendarMonth = monthKey();
  let selectedCalendarDate = dateKey();
  let categoryFilter = 'expense';
  let hideBalance = false;
  let deferredInstallPrompt = null;
  let toastTimer;
  let calendarSlideDir = '';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seed();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.transactions)) return seed();
      const categories = [...parsed.categories];
      defaultCategories.forEach(base => {
        if (!categories.some(c => c.type === base.type && c.name.toLocaleLowerCase('vi') === base.name.toLocaleLowerCase('vi'))) {
          categories.push({ ...base });
        }
      });
      return {
        version: 1,
        categories,
        transactions: parsed.transactions,
        settings: { theme: parsed.settings?.theme === 'dark' ? 'dark' : 'light' }
      };
    } catch {
      return seed();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { showToast('Không thể lưu dữ liệu. Bộ nhớ trình duyệt có thể đã đầy.'); }
  }

  function showToast(message) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 2600);
  }

  function setTheme() {
    document.documentElement.dataset.theme = state.settings.theme;
    $('#themeIcon').innerHTML = state.settings.theme === 'dark'
      ? '<path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.6 8.6 0 1 0 20.5 15.5Z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>';
    document.querySelector('meta[name="theme-color"]').content = state.settings.theme === 'dark' ? '#0E1512' : '#1D352B';
  }

  function categoryFor(tx) {
    return state.categories.find(c => c.id === tx.categoryId) || { name: tx.categoryName || 'Danh mục đã xóa', icon: '📦', color: '#929A96' };
  }

  function totals(month) {
    const list = state.transactions.filter(t => !month || t.date?.startsWith(month));
    return {
      income: list.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0),
      expense: list.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
    };
  }

  function signedAmount(tx) { return `${tx.type === 'income' ? '+' : '−'}${money(tx.amount)}`; }

  function evaluateExpression(expr) {
    const tokens = String(expr || '').match(/\d+|[+\-×÷]/g) || [];
    if (!tokens.length || !/^\d+$/.test(tokens[0])) return null;
    if (/[+\-×÷]$/.test(tokens[tokens.length - 1])) tokens.pop();
    if (!tokens.length) return null;
    const values = [], ops = [];
    tokens.forEach((t, i) => (i % 2 === 0 ? values.push(Number(t)) : ops.push(t)));
    for (const op of ['×', '÷']) {
      for (let i = 0; i < ops.length;) {
        if (ops[i] === op) {
          values[i] = op === '×' ? values[i] * values[i + 1] : values[i] / values[i + 1];
          values.splice(i + 1, 1);
          ops.splice(i, 1);
        } else i++;
      }
    }
    let result = values[0];
    ops.forEach((op, i) => { result = op === '+' ? result + values[i + 1] : result - values[i + 1]; });
    return Number.isFinite(result) && result >= 0 ? Math.round(result) : null;
  }

  function formatExpressionPreview(expr) {
    if (!expr) return '';
    return expr.replace(/\d+/g, d => Number(d).toLocaleString('vi-VN')).replace(/([+\-×÷])/g, ' $1 ');
  }

  function transactionRow(tx) {
    const cat = categoryFor(tx);
    return `<div class="transaction-row" role="button" tabindex="0" data-action="edit-transaction" data-id="${escapeAttr(tx.id)}" aria-label="Sửa giao dịch ${escapeAttr(tx.note || cat.name)}">
      <div class="category-icon" style="background:${hexToRgba(cat.color, 0.16)}">${escapeHTML(cat.icon)}</div>
      <div class="transaction-info">
        <strong>${escapeHTML(tx.note?.trim() || cat.name)}</strong>
        <small>${escapeHTML(cat.name)} · ${prettyDate(tx.date)}</small>
      </div>
      <div class="transaction-amount ${tx.type}">${signedAmount(tx)}</div>
    </div>`;
  }

  function renderEntry() {
    const cats = state.categories.filter(c => c.type === entryType);
    if (!cats.some(c => c.id === entryCategoryId)) entryCategoryId = cats[0]?.id || '';
    const selected = cats.find(c => c.id === entryCategoryId);
    const hasOp = /[+\-×÷]/.test(entryAmountExpression);
    const amountTail = entryAmountExpression.split(/[+\-×÷]/).pop() || '';
    const amountDisplay = amountTail ? Number(amountTail).toLocaleString('vi-VN') : '';
    const exprPreview = hasOp ? formatExpressionPreview(entryAmountExpression) : '';
    const bottomCalcKey = hasOp ? '=' : 'OK';
    const dayLabel = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(entryDate + 'T12:00:00').getDay()];
    const todayStr = dateKey();
    const yesterdayStr = offsetDateKey(-1);

    return `<section class="entry-screen">
      <div class="entry-header-row">
        <h1>${entryType === 'expense' ? 'Nhập khoản chi tiêu' : 'Nhập khoản thu nhập'}</h1>
        <div class="entry-type-switch">
          <button type="button" data-action="entry-type" data-type="expense" class="${entryType === 'expense' ? 'active expense' : ''}">Tiền chi</button>
          <button type="button" data-action="entry-type" data-type="income" class="${entryType === 'income' ? 'active income' : ''}">Tiền thu</button>
        </div>
      </div>

      <button class="entry-amount-card ${entryType} ${entryCalculatorVisible ? 'active' : ''}" type="button" data-action="show-entry-calculator" aria-label="Nhập số tiền">
        <span class="amount-label">${exprPreview ? escapeHTML(exprPreview) : 'Số tiền'}</span>
        <div class="amount-display"><strong>${amountDisplay || '0'}</strong><span>đ</span></div>
        <span class="amount-hint">🧮 Chạm để mở máy tính</span>
      </button>

      <div class="entry-date-chips">
        <button type="button" class="date-chip-btn" data-action="entry-date">
          <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
          <span>${prettyDate(entryDate)} (${dayLabel})</span>
        </button>
        <button type="button" class="quick-day-chip ${entryDate === todayStr ? 'active' : ''}" data-action="set-quick-date" data-date="${todayStr}">Hôm nay</button>
        <button type="button" class="quick-day-chip ${entryDate === yesterdayStr ? 'active' : ''}" data-action="set-quick-date" data-date="${yesterdayStr}">Hôm qua</button>
      </div>

      <div class="entry-note-bar">
        <svg viewBox="0 0 24 24"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/></svg>
        <input id="entryNote" placeholder="Cà phê sáng, ăn trưa..." maxlength="90" value="${escapeAttr(entryNote)}">
      </div>

      <div class="entry-category-section">
        <div class="entry-category-heading">
          <strong>Danh mục</strong>
          <span class="selected-chip">${selected ? `${escapeHTML(selected.icon)} ${escapeHTML(selected.name)}` : 'Chọn một danh mục'}</span>
        </div>
        <div class="entry-category-grid">
          ${cats.map(c => `<button type="button" class="entry-category ${entryType} ${c.id === entryCategoryId ? 'selected' : ''}" style="--cat-bg:${hexToRgba(c.color, 0.13)};--cat-border:${hexToRgba(c.color, 0.24)}" data-action="entry-category" data-id="${escapeAttr(c.id)}">
            <span class="entry-category-icon">${escapeHTML(c.icon)}</span>
            <span class="cat-label">${escapeHTML(c.name)}</span>
          </button>`).join('')}
          <button type="button" class="entry-category manage-categories" data-action="manage-categories">
            <span class="manage-arrow">＋</span>
            <span class="cat-label">Sửa/Thêm</span>
          </button>
        </div>
      </div>

      <div class="entry-submit-row">
        <button type="button" class="entry-submit ${entryType}" data-action="save-entry">${entryType === 'expense' ? 'Lưu khoản chi' : 'Lưu khoản thu'}</button>
      </div>


    </section>`;
  }

  function openCategoryManager() {
    const cats = state.categories.filter(c => c.type === entryType);
    openModal(
      'Quản lý danh mục',
      `<div class="category-manager-switch">
        <button type="button" data-action="manager-type" data-type="expense" class="${entryType === 'expense' ? 'active' : ''}">Chi tiêu</button>
        <button type="button" data-action="manager-type" data-type="income" class="${entryType === 'income' ? 'active' : ''}">Thu nhập</button>
      </div>
      <button class="manager-add" data-action="add-category" type="button">＋ Thêm danh mục</button>
      <div class="manager-category-list">
        ${cats.map(c => `<div class="manager-category-row">
          <span class="manager-icon" style="background:${hexToRgba(c.color, 0.16)}">${escapeHTML(c.icon)}</span>
          <strong>${escapeHTML(c.name)}</strong>
          <button data-action="edit-category" data-id="${escapeAttr(c.id)}" type="button">Sửa</button>
          <button class="manager-delete" data-action="delete-category" data-id="${escapeAttr(c.id)}" type="button" aria-label="Xóa">×</button>
        </div>`).join('')}
      </div>`
    );
  }

  function renderOverview() {
    const t = totals(selectedMonth);
    const all = totals(null);
    const balance = all.income - all.expense;
    const recent = [...state.transactions]
      .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 7);

    return `<div class="page-heading">
        <div>
          <div class="eyebrow">Chào bạn, hôm nay thế nào?</div>
          <h1>Tổng quan tài chính</h1>
        </div>
        <label class="month-control" title="Chọn tháng">
          <input type="month" id="overviewMonth" value="${selectedMonth}" aria-label="Chọn tháng">
        </label>
      </div>
      <div class="balance-card">
        <svg class="balance-watermark" viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <path d="M60 112V48" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          <path d="M60 72C60 46 40 30 16 28C17 54 35 70 60 72Z" fill="currentColor"/>
          <path d="M60 62C60 34 81 18 106 16C105 44 86 60 60 62Z" fill="currentColor"/>
        </svg>
        <div class="balance-top">
          <span class="balance-label">🌿 Số dư hiện tại</span>
          <button class="privacy-btn" id="privacyBtn" type="button" aria-label="Ẩn hoặc hiện số dư">
            ${hideBalance
              ? '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c6.4 0 10 8 10 8a17.6 17.6 0 0 1-3.2 4.3M6.2 6.2C3.6 8 2 12 2 12s3.6 8 10 8a10 10 0 0 0 4.1-.9"/></svg>'
              : '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'}
          </button>
        </div>
        <div class="balance-number">${hideBalance ? '••••••••' : money(balance)}</div>
        <div class="balance-divider"></div>
        <div class="balance-foot">
          <div>
            <span>↑ Thu tháng này</span>
            <strong class="income-text">${hideBalance ? '••••••' : `+${money(t.income)}`}</strong>
          </div>
          <div>
            <span>↓ Chi tháng này</span>
            <strong class="expense-text">${hideBalance ? '••••••' : `−${money(t.expense)}`}</strong>
          </div>
        </div>
      </div>

      <div class="stat-pair">
        <div class="mini-stat">
          <div class="mini-icon income"><svg viewBox="0 0 24 24"><path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z"/><path d="M16 12h.01"/></svg></div>
          <div><small>Tổng thu tháng</small><strong class="income">${hideBalance ? '••••••' : `+${money(t.income)}`}</strong></div>
        </div>
        <div class="mini-stat">
          <div class="mini-icon expense"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/></svg></div>
          <div><small>Tổng chi tháng</small><strong class="expense">${hideBalance ? '••••••' : `−${money(t.expense)}`}</strong></div>
        </div>
      </div>

      <div class="section-head">
        <h2>Giao dịch gần đây</h2>
        <button class="text-button" data-nav="statistics" type="button">Xem thống kê →</button>
      </div>
      <section class="transaction-list">
        ${recent.length ? recent.map(transactionRow).join('') : `<div class="empty-state">
          <div class="empty-emoji">🌱</div>
          <strong>Chưa có giao dịch nào</strong>
          <p>Thêm giao dịch đầu tiên để bắt đầu theo dõi chi tiêu.</p>
        </div>`}
      </section>`;
  }

  function renderDonut(items, total) {
    const radius = 78;
    const circ = 2 * Math.PI * radius;
    let offset = 0;
    const circles = items.map(item => {
      const length = total ? (item.amount / total) * circ : 0;
      const circle = `<circle cx="110" cy="110" r="${radius}" fill="none" stroke="${escapeAttr(item.color)}" stroke-width="24" stroke-dasharray="${length} ${circ - length}" stroke-dashoffset="${-offset}" stroke-linecap="butt"/>`;
      offset += length;
      return circle;
    }).join('');
    return `<svg class="donut-svg" viewBox="0 0 220 220" role="img" aria-label="Biểu đồ tỷ trọng chi tiêu theo danh mục"><circle cx="110" cy="110" r="${radius}" fill="none" stroke="var(--surface-2)" stroke-width="24"/>${circles || ''}</svg>`;
  }

  function renderStatistics() {
    const t = totals(selectedMonth);
    const grouped = {};
    state.transactions
      .filter(tx => tx.type === 'expense' && tx.date?.startsWith(selectedMonth))
      .forEach(tx => {
        const c = categoryFor(tx);
        const key = tx.categoryId || c.name;
        if (!grouped[key]) grouped[key] = { name: c.name, icon: c.icon, color: c.color, amount: 0 };
        grouped[key].amount += Number(tx.amount);
      });
    const items = Object.values(grouped).sort((a, b) => b.amount - a.amount);
    const legend = items.map(item => {
      const pct = t.expense ? Math.round((item.amount / t.expense) * 100) : 0;
      return `<div class="legend-row">
        <span class="legend-dot" style="background:${escapeAttr(item.color)}"></span>
        <span class="legend-icon-well" style="background:${hexToRgba(item.color, 0.16)}">${escapeHTML(item.icon)}</span>
        <span class="legend-name">${escapeHTML(item.name)}</span>
        <strong class="legend-value">${money(item.amount)}</strong>
        <div class="legend-bar-col">
          <span class="legend-percent">${pct}%</span>
          <span class="legend-track"><span class="legend-fill" style="width:${pct}%;background:${escapeAttr(item.color)};display:block"></span></span>
        </div>
      </div>`;
    }).join('');

    const diff = t.income - t.expense;
    const txCount = state.transactions.filter(x => x.date?.startsWith(selectedMonth)).length;

    return `<div class="page-heading">
        <div>
          <div class="eyebrow">Hiểu rõ dòng tiền của bạn</div>
          <h1>Thống kê chi tiêu</h1>
        </div>
        <label class="month-control">
          <input type="month" id="statsMonth" value="${selectedMonth}" aria-label="Lọc thống kê theo tháng">
        </label>
      </div>

      <section class="stats-main-card">
        <div class="stats-card-head">
          <h2>Tổng quan chi tiêu</h2>
          <span>Tháng ${selectedMonth.split('-').reverse().join('/')}</span>
        </div>
        <div class="chart-wrap">
          ${renderDonut(items, t.expense)}
          <div class="donut-center">
            <small>Tổng chi</small>
            <strong>${money(t.expense)}</strong>
          </div>
        </div>
        ${items.length ? `<div class="legend-list">${legend}</div>` : `<div class="empty-state"><strong>Chưa có dữ liệu</strong><p>Giao dịch chi trong tháng sẽ xuất hiện ở đây.</p></div>`}
      </section>

      <div class="stats-kpi-grid">
        <div class="kpi-tile income">
          <small>Tổng thu ↑</small>
          <strong>${money(t.income)}</strong>
        </div>
        <div class="kpi-tile expense">
          <small>Tổng chi ↓</small>
          <strong>${money(t.expense)}</strong>
        </div>
        <div class="kpi-tile net">
          <small>Chênh lệch</small>
          <strong style="color:${diff >= 0 ? 'var(--income)' : 'var(--expense)'}">${diff >= 0 ? '+' : '−'}${money(Math.abs(diff))}</strong>
        </div>
        <div class="kpi-tile count">
          <small>Số giao dịch</small>
          <strong>${txCount} giao dịch</strong>
        </div>
      </div>`;
  }

  function compactMoney(value) {
    const amount = Math.abs(Number(value) || 0);
    if (amount >= 1000000) return `${(amount / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}tr`;
    if (amount >= 1000) return `${Math.round(amount / 1000).toLocaleString('vi-VN')}k`;
    return number(amount);
  }

  function monthName(month) {
    const [year, monthNumber] = month.split('-').map(Number);
    return `Tháng ${monthNumber} năm ${year}`;
  }

  function changeCalendarMonth(delta) {
    calendarSlideDir = delta > 0 ? 'slide-next' : 'slide-prev';
    const [year, month] = calendarMonth.split('-').map(Number);
    const next = new Date(year, month - 1 + delta, 1);
    calendarMonth = monthKey(next);
    const wantedDay = Number(selectedCalendarDate.slice(8, 10)) || 1;
    const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    selectedCalendarDate = dateKey(new Date(next.getFullYear(), next.getMonth(), Math.min(wantedDay, lastDay)));
    render();
  }

  function renderCalendar() {
    const [year, month] = calendarMonth.split('-').map(Number);
    const first = new Date(year, month - 1, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month, 0).getDate();
    const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;
    const gridStart = new Date(year, month - 1, 1 - offset);
    const byDate = new Map();

    state.transactions.forEach(tx => {
      if (!tx.date) return;
      if (!byDate.has(tx.date)) byDate.set(tx.date, { income: 0, expense: 0, transactions: [] });
      const day = byDate.get(tx.date);
      day[tx.type] += Number(tx.amount) || 0;
      day.transactions.push(tx);
    });

    const cells = Array.from({ length: cellCount }, (_, index) => {
      const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
      const key = dateKey(date);
      const day = byDate.get(key) || { income: 0, expense: 0, transactions: [] };
      const isOutside = key.slice(0, 7) !== calendarMonth;
      const classes = ['calendar-day'];
      if (isOutside) classes.push('outside-month');
      if (key === selectedCalendarDate) classes.push('selected');
      if (key === dateKey()) classes.push('today');
      const amounts = (day.income || day.expense)
        ? `<span class="calendar-day-amounts">${day.income ? `<small class="income">+${compactMoney(day.income)}</small>` : ''}${day.expense ? `<small class="expense">−${compactMoney(day.expense)}</small>` : ''}</span>`
        : (!isOutside ? '<span class="calendar-day-amounts"><small class="empty-dash">–</small></span>' : '<span class="calendar-day-amounts"></span>');
      return `<button class="${classes.join(' ')}" data-action="calendar-day" data-date="${key}" type="button" aria-label="${prettyDate(key)}, thu ${money(day.income)}, chi ${money(day.expense)}"><span class="day-number">${date.getDate()}</span>${amounts}</button>`;
    }).join('');

    const monthly = totals(calendarMonth);
    const selected = byDate.get(selectedCalendarDate) || { income: 0, expense: 0, transactions: [] };
    const selectedTransactions = [...selected.transactions].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const dayNet = selected.income - selected.expense;
    const monthNet = monthly.income - monthly.expense;

    return `<div class="page-heading">
        <div>
          <h1>Lịch thu chi</h1>
          <div class="eyebrow">Theo dõi dòng tiền mỗi ngày</div>
        </div>
      </div>

      <div class="calendar-toolbar">
        <button class="calendar-month-arrow" data-action="calendar-prev" type="button" aria-label="Tháng trước">‹</button>
        <strong>
          <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
          ${monthName(calendarMonth)}
        </strong>
        <button class="calendar-month-arrow" data-action="calendar-next" type="button" aria-label="Tháng sau">›</button>
      </div>

      <section class="calendar-panel" aria-label="Lịch giao dịch theo tháng">
        <div class="calendar-weekdays"><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span></div>
        <div class="calendar-grid">${cells}</div>
      </section>

      <section class="calendar-summary" aria-label="Tổng kết tháng">
        <div><small>Thu nhập</small><strong class="income">+${money(monthly.income)}</strong></div>
        <div><small>Chi tiêu</small><strong class="expense">−${money(monthly.expense)}</strong></div>
        <div><small>Chênh lệch</small><strong class="${monthNet >= 0 ? 'income' : 'expense'}">${monthNet >= 0 ? '+' : '−'}${money(Math.abs(monthNet))}</strong></div>
      </section>

      <div class="section-head">
        <span class="calendar-day-title">
          <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
          ${fullWeekdayLabel(selectedCalendarDate)}
          <span class="brass-dot"></span>
        </span>
        <span class="calendar-day-net ${dayNet >= 0 ? 'income' : 'expense'}">${dayNet >= 0 ? '+' : '−'}${money(Math.abs(dayNet))}</span>
      </div>

      <section class="transaction-list calendar-transactions">
        ${selectedTransactions.length ? selectedTransactions.map(transactionRow).join('') : `<div class="empty-state">
          <div class="empty-emoji">🌱</div>
          <strong>Chưa có giao dịch trong ngày này</strong>
          <p>Chạm 2 lần vào ngày trên lịch để thêm giao dịch nhanh.</p>
        </div>`}
      </section>`;
  }

  function renderData() {
    return `<div class="page-heading">
        <div>
          <div class="eyebrow">Dữ liệu luôn trong tầm kiểm soát</div>
          <h1>Lưu trữ &amp; sao lưu</h1>
        </div>
      </div>
      <div class="data-grid">
        <section class="data-card">
          <div class="data-icon"><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></svg></div>
          <h3>Xuất bản sao lưu</h3>
          <p>Tải toàn bộ danh mục, giao dịch và cài đặt thành tệp để cất giữ an toàn.</p>
          <button class="primary-button full-button" data-action="export-json" type="button">Xuất dữ liệu JSON</button>
          <button class="secondary-button full-button" style="margin-top:8px" data-action="export-csv" type="button">Xuất giao dịch CSV</button>
        </section>
        <section class="data-card">
          <div class="data-icon"><svg viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M4 17v4h16v-4"/></svg></div>
          <h3>Khôi phục dữ liệu</h3>
          <p>Nhập tệp JSON đã sao lưu hoặc thêm giao dịch từ tệp CSV.</p>
          <button class="primary-button full-button" data-action="import-data" type="button">Chọn tệp để nhập</button>
          <input id="importFile" type="file" accept=".json,.csv,application/json,text/csv" hidden>
        </section>
      </div>
      <div class="privacy-note">
        <svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></svg>
        <div><strong>Riêng tư theo mặc định.</strong><br>Dữ liệu được lưu cục bộ trên trình duyệt của thiết bị này, không cần tài khoản và không gửi lên máy chủ. Hãy xuất bản sao lưu định kỳ để tránh mất dữ liệu khi xóa trình duyệt hoặc đổi máy.</div>
      </div>
      <div class="privacy-note">
        <svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>
        <div><strong>Đang lưu ${state.transactions.length} giao dịch và ${state.categories.length} danh mục.</strong><br>Ứng dụng hoạt động mượt mà khi offline sau lần mở đầu tiên trên trình duyệt hỗ trợ PWA.</div>
      </div>`;
  }

  function getEntryAmountParts() {
    const hasOp = /[+\-×÷]/.test(entryAmountExpression);
    const amountTail = entryAmountExpression.split(/[+\-×÷]/).pop() || '';
    const amountDisplay = amountTail ? Number(amountTail).toLocaleString('vi-VN') : '';
    const exprPreview = hasOp ? formatExpressionPreview(entryAmountExpression) : '';
    const bottomCalcKey = hasOp ? '=' : 'OK';
    return { hasOp, amountDisplay, exprPreview, bottomCalcKey };
  }

  function renderEntryCalculator() {
    const root = $('#calcRoot');
    if (!root) return;
    if (!entryCalculatorVisible || activeView !== 'entry') {
      root.innerHTML = '';
      document.body.classList.remove('calc-open');
      return;
    }
    document.body.classList.add('calc-open');
    const { amountDisplay, exprPreview, bottomCalcKey } = getEntryAmountParts();
    // If already open, update only the numbers in-place so the sheet never flickers or replays slide-up
    const existing = root.querySelector('.entry-calculator');
    if (existing && !existing.classList.contains('closing')) {
      const smallEl = existing.querySelector('.calc-preview-bar small');
      const strongEl = existing.querySelector('.calc-preview-bar strong');
      const eqBtn = existing.querySelector('.calc-equal');
      if (smallEl) smallEl.textContent = exprPreview || 'Máy tính bỏ túi';
      if (strongEl) strongEl.textContent = `${amountDisplay || '0'} đ`;
      if (eqBtn) {
        eqBtn.textContent = bottomCalcKey;
        eqBtn.dataset.entryKey = bottomCalcKey;
      }
      return;
    }
    root.innerHTML = `<div class="entry-calculator-backdrop" data-action="hide-entry-calculator"></div>
      <section class="entry-calculator" aria-label="Bàn phím nhập tiền">
        <div class="entry-calculator-toolbar">
          <div class="calc-preview-bar">
            <small>${escapeHTML(exprPreview || 'Máy tính bỏ túi')}</small>
            <strong>${amountDisplay || '0'} đ</strong>
          </div>
          <button type="button" data-action="hide-entry-calculator">Xong</button>
        </div>
        <div class="quick-amount-strip" aria-label="Chọn nhanh số tiền">
          <button type="button" data-quick-amount="20000">20k</button>
          <button type="button" data-quick-amount="50000">50k</button>
          <button type="button" data-quick-amount="100000">100k</button>
          <button type="button" data-quick-amount="200000">200k</button>
          <button type="button" data-quick-amount="500000">500k</button>
        </div>
        <div class="entry-calculator-grid">
          <button type="button" data-entry-key="7">7</button>
          <button type="button" data-entry-key="8">8</button>
          <button type="button" data-entry-key="9">9</button>
          <button type="button" class="calc-op" data-entry-key="÷">÷</button>
          <button type="button" class="calc-clear" data-entry-key="AC">AC</button>
          <button type="button" data-entry-key="4">4</button>
          <button type="button" data-entry-key="5">5</button>
          <button type="button" data-entry-key="6">6</button>
          <button type="button" class="calc-op" data-entry-key="×">×</button>
          <button type="button" class="calc-delete" data-entry-key="DEL">Del</button>
          <button type="button" data-entry-key="1">1</button>
          <button type="button" data-entry-key="2">2</button>
          <button type="button" data-entry-key="3">3</button>
          <button type="button" class="calc-op" data-entry-key="-">−</button>
          <button type="button" class="calc-equal" data-entry-key="${bottomCalcKey}">${bottomCalcKey}</button>
          <button type="button" data-entry-key="0">0</button>
          <button type="button" class="wide" data-entry-key="00">00</button>
          <button type="button" class="calc-op" data-entry-key="+">+</button>
        </div>
      </section>`;
  }

  function updateEntryAmountCardInPlace() {
    const { amountDisplay, exprPreview } = getEntryAmountParts();
    const card = $('.entry-amount-card');
    if (card) {
      const label = card.querySelector('.amount-label');
      const strong = card.querySelector('.amount-display strong');
      if (label) label.textContent = exprPreview || 'Số tiền';
      if (strong) strong.textContent = amountDisplay || '0';
    }
    renderEntryCalculator();
  }

  function closeEntryCalculator() {
    if (!entryCalculatorVisible) return;
    entryCalculatorVisible = false;
    document.body.classList.remove('calc-open');
    $('.entry-amount-card')?.classList.remove('active');
    const root = $('#calcRoot');
    const sheet = root?.querySelector('.entry-calculator');
    const backdrop = root?.querySelector('.entry-calculator-backdrop');
    if (!sheet) { if (root) root.innerHTML = ''; return; }
    sheet.classList.add('closing');
    backdrop?.classList.add('closing');
    setTimeout(() => {
      if (!entryCalculatorVisible && root) root.innerHTML = '';
    }, 185);
  }

  function render() {
    setTheme();
    const views = { entry: renderEntry, overview: renderOverview, calendar: renderCalendar, statistics: renderStatistics, data: renderData };
    $('#mainContent').innerHTML = (views[activeView] || renderEntry)();
    $$('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.nav === activeView));
    if (calendarSlideDir) {
      $('.calendar-panel')?.classList.add(calendarSlideDir);
      calendarSlideDir = '';
    }
    renderEntryCalculator();
  }

  function navigate(view) {
    const changed = activeView !== view;
    activeView = view;
    entryCalculatorVisible = false;
    document.body.classList.remove('calc-open');
    const main = $('#mainContent');
    if (changed && main) {
      main.classList.remove('view-enter');
      void main.offsetWidth; // restart lightweight GPU animation
      main.classList.add('view-enter');
    }
    render();
    main?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
  function escapeAttr(value) { return escapeHTML(value).replace(/`/g, '&#96;'); }
  function hexToRgba(hex, alpha) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
    if (!m) return `rgba(130,145,130,${alpha})`;
    return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${alpha})`;
  }

  function openModal(title, body) {
    $('#modalRoot').innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(title)}"><div class="modal-header"><h2>${escapeHTML(title)}</h2><button class="close-modal" data-action="close-modal" type="button" aria-label="Đóng">×</button></div>${body}</section></div>`;
    document.body.classList.add('modal-open');
    syncVisualViewport();
  }
  function closeModal() {
    document.body.classList.remove('modal-open');
    const root = $('#modalRoot');
    const backdrop = root?.querySelector('.modal-backdrop');
    if (!backdrop) { if (root) root.innerHTML = ''; return; }
    backdrop.classList.add('closing');
    setTimeout(() => {
      if (root && backdrop.parentNode === root) root.innerHTML = '';
    }, 155);
  }

  let calculatorExpression = '';
  function formatInputMoney(value) { const digits = String(value || '').replace(/\D/g, ''); return digits ? Number(digits).toLocaleString('vi-VN') : ''; }
  function updateCalculatorDisplay() {
    const input = $('#txAmount');
    if (!input) return;
    const tail = calculatorExpression.split(/[+\-×÷]/).pop() || '';
    input.value = formatInputMoney(tail);
    input.dataset.expression = calculatorExpression;
  }
  function pressCalculatorKey(key) {
    if (!$('#txAmount')) return;
    if (key === 'AC') calculatorExpression = '';
    else if (key === 'DEL') calculatorExpression = calculatorExpression.slice(0, -1);
    else if (key === 'OK' || key === '=') {
      const evaluated = evaluateExpression(calculatorExpression);
      if (evaluated !== null) calculatorExpression = String(evaluated);
    } else if (['+', '-', '×', '÷'].includes(key)) {
      if (calculatorExpression && !/[+\-×÷]$/.test(calculatorExpression)) calculatorExpression += key;
    } else if (/^\d{1,2}$/.test(key) && calculatorExpression.length < 18) calculatorExpression += key;
    updateCalculatorDisplay();
  }

  function openTransactionModal(tx = null) {
    calculatorExpression = tx ? String(Math.round(Number(tx.amount) || 0)) : '';
    const type = tx?.type || 'expense';
    const options = state.categories.filter(c => c.type === type);
    const categoryId = tx?.categoryId || options[0]?.id || '';
    openModal(
      tx ? 'Sửa giao dịch' : 'Thêm giao dịch',
      `<form id="transactionForm" data-form="transaction">
        <input type="hidden" name="id" value="${escapeAttr(tx?.id || '')}">
        <div class="type-switch">
          <button type="button" data-action="set-tx-type" data-type="expense" class="${type === 'expense' ? 'active' : ''}">Khoản chi</button>
          <button type="button" data-action="set-tx-type" data-type="income" class="${type === 'income' ? 'active' : ''}">Khoản thu</button>
        </div>
        <input type="hidden" name="type" value="${type}">
        <div class="field">
          <label for="txAmount">SỐ TIỀN (VNĐ)</label>
          <input class="amount-input" id="txAmount" name="amount" type="text" inputmode="none" autocomplete="off" placeholder="0" value="${tx ? Number(tx.amount).toLocaleString('vi-VN') : ''}" readonly required>
          <div class="calculator-pad" aria-label="Bàn phím máy tính">
            <button type="button" data-action="calc-key" data-key="7">7</button>
            <button type="button" data-action="calc-key" data-key="8">8</button>
            <button type="button" data-action="calc-key" data-key="9">9</button>
            <button type="button" data-action="calc-key" data-key="÷">÷</button>
            <button type="button" data-action="calc-key" data-key="4">4</button>
            <button type="button" data-action="calc-key" data-key="5">5</button>
            <button type="button" data-action="calc-key" data-key="6">6</button>
            <button type="button" data-action="calc-key" data-key="×">×</button>
            <button type="button" data-action="calc-key" data-key="1">1</button>
            <button type="button" data-action="calc-key" data-key="2">2</button>
            <button type="button" data-action="calc-key" data-key="3">3</button>
            <button type="button" data-action="calc-key" data-key="-">−</button>
            <button type="button" data-action="calc-key" data-key="0">0</button>
            <button type="button" data-action="calc-key" data-key="00">00</button>
            <button type="button" data-action="calc-key" data-key="+">+</button>
            <button type="button" class="calc-clear" data-action="calc-key" data-key="AC">AC</button>
            <button type="button" class="calc-delete" data-action="calc-key" data-key="DEL">Del</button>
            <button type="button" class="calc-ok" data-action="calc-key" data-key="OK">OK</button>
          </div>
        </div>
        <div class="form-two">
          <div class="field">
            <label for="txCategory">DANH MỤC</label>
            <select id="txCategory" name="categoryId" required>
              ${options.map(c => `<option value="${escapeAttr(c.id)}" ${c.id === categoryId ? 'selected' : ''}>${escapeHTML(c.icon)} ${escapeHTML(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="txDate">NGÀY</label>
            <input id="txDate" type="date" name="date" value="${escapeAttr(tx?.date || dateKey())}" required>
          </div>
        </div>
        <div class="field">
          <label for="txNote">GHI CHÚ (KHÔNG BẮT BUỘC)</label>
          <input id="txNote" name="note" maxlength="90" placeholder="Ví dụ: Cà phê với bạn" value="${escapeAttr(tx?.note || '')}">
        </div>
        <div class="form-actions">
          ${tx ? `<button class="danger-button" data-action="delete-transaction" data-id="${escapeAttr(tx.id)}" type="button">Xóa</button>` : ''}
          <button class="primary-button" type="submit">${tx ? 'Lưu thay đổi' : 'Lưu giao dịch'}</button>
        </div>
      </form>`
    );
  }

  function refreshTxCategoryOptions(type, selected = '') {
    const select = $('#txCategory');
    if (!select) return;
    const cats = state.categories.filter(c => c.type === type);
    select.innerHTML = cats.map(c => `<option value="${escapeAttr(c.id)}" ${c.id === selected ? 'selected' : ''}>${escapeHTML(c.icon)} ${escapeHTML(c.name)}</option>`).join('');
    if (!cats.length) select.innerHTML = '<option value="">Chưa có danh mục — hãy tạo mới</option>';
    $('#transactionForm [name="type"]').value = type;
  }

  function pressEntryCalculatorKey(key) {
    if (key === 'AC') entryAmountExpression = '';
    else if (key === 'DEL') entryAmountExpression = entryAmountExpression.slice(0, -1);
    else if (key === 'OK' || key === '=') {
      const evaluated = evaluateExpression(entryAmountExpression);
      if (evaluated !== null) entryAmountExpression = String(evaluated);
      if (key === 'OK') { updateEntryAmountCardInPlace(); closeEntryCalculator(); return; }
    } else if (['+', '-', '×', '÷'].includes(key)) {
      if (entryAmountExpression && !/[+\-×÷]$/.test(entryAmountExpression)) entryAmountExpression += key;
    } else if (/^\d{1,2}$/.test(key) && entryAmountExpression.length < 18) entryAmountExpression += key;
    updateEntryAmountCardInPlace();
  }

  function saveEntryTransaction() {
    const evaluated = evaluateExpression(entryAmountExpression);
    const amount = evaluated !== null ? evaluated : Number((entryAmountExpression.match(/\d+$/) || ['0'])[0]);
    const cat = state.categories.find(c => c.id === entryCategoryId && c.type === entryType);
    if (!amount || !Number.isFinite(amount)) { showToast('Vui lòng nhập số tiền lớn hơn 0.'); return; }
    if (!cat) { showToast('Hãy chọn hoặc tạo danh mục.'); return; }
    state.transactions.push({
      id: makeId(),
      type: entryType,
      amount,
      categoryId: cat.id,
      categoryName: cat.name,
      date: entryDate,
      note: entryNote.trim(),
      createdAt: Date.now()
    });
    saveState();
    entryAmountExpression = '';
    entryNote = '';
    entryCalculatorVisible = false;
    entryDate = dateKey();
    render();
    showToast(entryType === 'expense' ? 'Đã lưu khoản chi.' : 'Đã lưu khoản thu.');
  }

  function openDayTransactionsModal(date) {
    const txs = state.transactions.filter(t => t.date === date).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!txs.length) {
      entryDate = date;
      entryType = 'expense';
      entryCategoryId = '';
      navigate('entry');
      showToast('Ngày này chưa có giao dịch. Bạn có thể nhập khoản mới.');
      return;
    }
    openModal(
      `Giao dịch ngày ${prettyDate(date)}`,
      `<div class="day-edit-list">${txs.map(tx => {
        const c = categoryFor(tx);
        return `<button type="button" class="day-edit-row" data-action="edit-transaction" data-id="${escapeAttr(tx.id)}">
          <span>${escapeHTML(c.icon)}</span>
          <span><strong>${escapeHTML(tx.note || c.name)}</strong><small>${escapeHTML(c.name)}</small></span>
          <b class="${tx.type}">${tx.type === 'income' ? '+' : '−'}${money(tx.amount)}</b>
        </button>`;
      }).join('')}</div>`
    );
  }

  function openCategoryModal(category = null) {
    const c = category || { type: entryType, name: '', icon: '🛒', color: '#D9A66B' };
    const icons = ['🛒', '🚕', '✈️', '🍔', '🍰', '🍦', '🥣', '🍞', '🚢', '🍩', '🎥', '☕', '⭐', '👗', '👖', '🍷', '🍜', '🥤', '📚', '💊', '🏠', '🎮', '📱', '🎁', '💡', '🚲', '🐾', '🌸', '🧴', '🧾', '💼', '💵'];
    const colors = ['#FFE66D', '#FFC1AD', '#FF898D', '#F7B5DC', '#F3B6F6', '#FF850D', '#F20D18', '#F84D86', '#E34BB8', '#D84CF0', '#B56B00', '#B20D1B', '#B23D55', '#B50078', '#94109C', '#FFFF65', '#D9FF67', '#DDF9B5', '#9CF4D7', '#55E8E8', '#FFD900', '#9BEA00', '#46D000', '#24CBA1', '#149EEA', '#A8A000', '#008D27', '#008B8E', '#237E9B', '#B8C2C4'];
    openModal(
      category ? 'Chỉnh sửa danh mục' : 'Tạo danh mục mới',
      `<form id="categoryForm" data-form="category" class="category-editor">
        <input type="hidden" name="id" value="${escapeAttr(c.id || '')}">
        <div class="field"><label>LOẠI DANH MỤC</label><div class="type-switch" style="margin:0"><button type="button" data-action="set-cat-type" data-type="expense" class="${c.type === 'expense' ? 'active' : ''}">Chi tiêu</button><button type="button" data-action="set-cat-type" data-type="income" class="${c.type === 'income' ? 'active' : ''}">Thu nhập</button></div><input type="hidden" name="type" value="${c.type}"></div>
        <div class="field"><label for="catName">TÊN</label><input id="catName" name="name" maxlength="28" placeholder="Vui lòng nhập tên danh mục" value="${escapeAttr(c.name)}" required></div>
        <div class="field"><label>BIỂU TƯỢNG</label><input type="hidden" name="icon" value="${escapeAttr(c.icon)}"><div class="category-icon-picker">${icons.map(icon => `<button type="button" data-action="pick-category-icon" data-icon="${icon}" class="${icon === c.icon ? 'selected' : ''}">${icon}</button>`).join('')}</div></div>
        <div class="field"><label>MÀU SẮC</label><input type="hidden" name="color" value="${escapeAttr(c.color)}"><div class="category-color-picker">${colors.map(color => `<button type="button" data-action="pick-category-color" data-color="${color}" style="background:${color}" class="${color.toLowerCase() === c.color.toLowerCase() ? 'selected' : ''}" aria-label="${color}"></button>`).join('')}</div><div class="custom-color-row"><span>Màu tùy chỉnh</span><input type="color" name="customColor" value="${escapeAttr(c.color)}" aria-label="Chọn màu tùy chỉnh"></div></div>
        <div class="category-preview"><span style="color:${escapeAttr(c.color)}" id="categoryPreviewIcon">${escapeHTML(c.icon)}</span><strong id="categoryPreviewName">${escapeHTML(c.name || 'Tên danh mục')}</strong></div>
        <div class="form-actions"><button class="primary-button full-button" type="submit">Lưu</button></div>
      </form>`
    );
  }

  function downloadFile(name, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportJSON() {
    const payload = { app: 'MocChi', version: 1, exportedAt: new Date().toISOString(), categories: state.categories, transactions: state.transactions, settings: state.settings };
    downloadFile(`moc-chi-sao-luu-${dateKey()}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    showToast('Đã xuất bản sao lưu JSON.');
  }
  function csvCell(value) { return `"${String(value ?? '').replace(/"/g, '""')}"`; }
  function exportCSV() {
    const rows = [['id', 'type', 'amount', 'categoryId', 'categoryName', 'date', 'note'], ...state.transactions.map(tx => [tx.id, tx.type, tx.amount, tx.categoryId, categoryFor(tx).name, tx.date, tx.note || ''])];
    const csv = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
    downloadFile(`moc-chi-giao-dich-${dateKey()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast('Đã xuất danh sách giao dịch CSV.');
  }
  function parseCSV(text) {
    const rows = []; let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) { if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; } else if (ch === '"') quoted = false; else field += ch; }
      else if (ch === '"') quoted = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
      else field += ch;
    }
    if (field.length || row.length) { row.push(field.replace(/\r$/, '')); rows.push(row); }
    return rows;
  }
  function importFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const content = String(reader.result || '');
        if (file.name.toLowerCase().endsWith('.csv')) {
          const rows = parseCSV(content.replace(/^\uFEFF/, ''));
          if (rows.length < 2) throw new Error('Tệp CSV không có giao dịch.');
          const headers = rows[0].map(x => x.trim());
          const idx = Object.fromEntries(headers.map((h, i) => [h, i]));
          if (!['type', 'amount', 'date'].every(k => idx[k] !== undefined)) throw new Error('CSV cần có các cột type, amount và date.');
          const imported = [];
          rows.slice(1).filter(r => r.length > 1).forEach(r => {
            const type = r[idx.type];
            const amount = Number(String(r[idx.amount] || '').replace(/[^\d.-]/g, ''));
            const date = r[idx.date];
            if (!['income', 'expense'].includes(type) || !Number.isFinite(amount) || amount <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return;
            const categoryName = r[idx.categoryName] || r[idx.category] || 'Khác';
            let cat = state.categories.find(c => c.type === type && (c.id === r[idx.categoryId] || c.name === categoryName));
            if (!cat) cat = state.categories.find(c => c.type === type && c.name === 'Khác') || state.categories.find(c => c.type === type);
            imported.push({ id: makeId(), type, amount, categoryId: cat?.id || '', categoryName, date, note: r[idx.note] || '', createdAt: Date.now() });
          });
          if (!imported.length) throw new Error('Không tìm thấy dòng giao dịch hợp lệ.');
          state.transactions.push(...imported); saveState(); render();
          showToast(`Đã nhập ${imported.length} giao dịch từ CSV.`);
        } else {
          const parsed = JSON.parse(content);
          if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.transactions)) throw new Error('Tệp JSON không đúng định dạng Mộc Chi.');
          const cats = parsed.categories.filter(c => c && ['income', 'expense'].includes(c.type) && c.name).map(c => ({ id: String(c.id || makeId()), type: c.type, name: String(c.name).slice(0, 28), icon: String(c.icon || '📦'), color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#929A96' }));
          const txs = parsed.transactions.filter(t => t && ['income', 'expense'].includes(t.type) && Number(t.amount) > 0 && /^\d{4}-\d{2}-\d{2}$/.test(t.date || '')).map(t => ({ id: String(t.id || makeId()), type: t.type, amount: Number(t.amount), categoryId: String(t.categoryId || ''), categoryName: String(t.categoryName || cats.find(c => c.id === t.categoryId)?.name || 'Khác'), date: t.date, note: String(t.note || ''), createdAt: Number(t.createdAt) || Date.now() }));
          if (!confirm(`Khôi phục bản sao lưu sẽ thay thế dữ liệu hiện tại bằng ${txs.length} giao dịch và ${cats.length} danh mục. Bạn nên xuất bản sao lưu hiện tại trước. Tiếp tục?`)) return;
          state = { version: 1, categories: cats.length ? cats : defaultCategories.map(x => ({ ...x })), transactions: txs, settings: { theme: parsed.settings?.theme === 'dark' ? 'dark' : 'light' } };
          saveState(); render(); showToast('Đã khôi phục dữ liệu từ JSON.');
        }
      } catch (error) { showToast(error.message || 'Không thể đọc tệp này.'); }
      $('#importFile').value = '';
    };
    reader.onerror = () => showToast('Không đọc được tệp đã chọn.');
    reader.readAsText(file);
  }

  function syncVisualViewport() {
    const viewport = window.visualViewport;
    const height = viewport?.height || window.innerHeight;
    const top = viewport?.offsetTop || 0;
    document.documentElement.style.setProperty('--vv-height', `${height}px`);
    document.documentElement.style.setProperty('--vv-top', `${top}px`);
    const backdrop = $('.modal-backdrop');
    const focused = $('#modalRoot :focus');
    const hasTextFocus = !!focused?.matches('input,textarea');
    const keyboardVisible = hasTextFocus && (viewport ? viewport.height < window.innerHeight - 100 : false);
    backdrop?.classList.toggle('keyboard-open', keyboardVisible);
    if (keyboardVisible && focused) requestAnimationFrame(() => revealFocusedModalField(focused));
  }
  function revealFocusedModalField(target) {
    const modal = $('.modal');
    if (!modal || !target || !target.isConnected) return;
    const modalRect = modal.getBoundingClientRect();
    const fieldRect = target.getBoundingClientRect();
    const margin = 18;
    if (fieldRect.bottom > modalRect.bottom - margin) modal.scrollTop += fieldRect.bottom - modalRect.bottom + margin;
    else if (fieldRect.top < modalRect.top + margin) modal.scrollTop -= modalRect.top + margin - fieldRect.top;
  }

  syncVisualViewport();
  window.addEventListener('resize', syncVisualViewport, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncVisualViewport, { passive: true });
    window.visualViewport.addEventListener('scroll', syncVisualViewport, { passive: true });
  }
  document.addEventListener('focusin', event => {
    if (!event.target.matches('#modalRoot input, #modalRoot select, #modalRoot textarea')) return;
    const target = event.target;
    setTimeout(() => { if (document.activeElement !== target) return; syncVisualViewport(); if (!window.visualViewport) revealFocusedModalField(target); }, 260);
  });
  document.addEventListener('focusout', () => {
    setTimeout(() => { const focused = $('#modalRoot :focus'); if (focused?.matches('input,select,textarea')) return; $('.modal-backdrop')?.classList.remove('keyboard-open'); syncVisualViewport(); }, 220);
  });

  document.addEventListener('click', event => {
    const quickAmt = event.target.closest('[data-quick-amount]');
    if (quickAmt) { entryAmountExpression = quickAmt.dataset.quickAmount; updateEntryAmountCardInPlace(); return; }
    const entryKey = event.target.closest('[data-entry-key]');
    if (entryKey) { pressEntryCalculatorKey(entryKey.dataset.entryKey); return; }
    const nav = event.target.closest('[data-nav]');
    if (nav) { event.preventDefault(); navigate(nav.dataset.nav); return; }
    const action = event.target.closest('[data-action]');
    if (!action) return;
    const kind = action.dataset.action;

    if (kind === 'set-quick-date') { entryDate = action.dataset.date; render(); return; }
    if (kind === 'calc-key') { pressCalculatorKey(action.dataset.key); return; }
    if (kind === 'close-modal') { closeModal(); return; }
    if (kind === 'backdrop-close' && event.target === action) { closeModal(); return; }
    if (kind === 'calendar-prev') { changeCalendarMonth(-1); return; }
    if (kind === 'calendar-next') { changeCalendarMonth(1); return; }
    if (kind === 'calendar-day') {
      const tapped = action.dataset.date, nowTap = Date.now();
      if (lastCalendarTap.date === tapped && nowTap - lastCalendarTap.time < 480) {
        lastCalendarTap = { date: '', time: 0 };
        openDayTransactionsModal(tapped);
        return;
      }
      lastCalendarTap = { date: tapped, time: nowTap };
      selectedCalendarDate = tapped;
      calendarMonth = selectedCalendarDate.slice(0, 7);
      render();
      return;
    }
    if (kind === 'entry-type') { entryType = action.dataset.type; entryCategoryId = ''; entryAmountExpression = ''; entryCalculatorVisible = false; render(); return; }
    if (kind === 'entry-category') { entryCategoryId = action.dataset.id; render(); return; }
    if (kind === 'manage-categories') { openCategoryManager(); return; }
    if (kind === 'manager-type') { entryType = action.dataset.type; openCategoryManager(); return; }
    if (kind === 'show-entry-calculator') { entryCalculatorVisible = true; $('.entry-amount-card')?.classList.add('active'); renderEntryCalculator(); return; }
    if (kind === 'hide-entry-calculator') { closeEntryCalculator(); return; }
    if (kind === 'entry-date') {
      openModal('Chọn ngày', `<form data-form="entry-date"><div class="field"><label for="entryDatePicker">NGÀY GIAO DỊCH</label><input id="entryDatePicker" type="date" name="date" value="${escapeAttr(entryDate)}" required></div><div class="form-actions"><button class="primary-button full-button" type="submit">Xác nhận</button></div></form>`);
      return;
    }
    if (kind === 'save-entry') { saveEntryTransaction(); return; }
    if (kind === 'pick-category-icon') {
      const form = $('#categoryForm'); form.elements.icon.value = action.dataset.icon;
      $$('[data-action="pick-category-icon"]', form).forEach(b => b.classList.toggle('selected', b === action));
      $('#categoryPreviewIcon').textContent = action.dataset.icon;
      return;
    }
    if (kind === 'pick-category-color') {
      const form = $('#categoryForm'); form.elements.color.value = action.dataset.color;
      $$('[data-action="pick-category-color"]', form).forEach(b => b.classList.toggle('selected', b === action));
      $('#categoryPreviewIcon').style.color = action.dataset.color;
      return;
    }
    if (kind === 'add-category') { openCategoryModal(); return; }
    if (kind === 'edit-category') { const c = state.categories.find(x => x.id === action.dataset.id); if (c) openCategoryModal(c); return; }
    if (kind === 'delete-category') {
      const c = state.categories.find(x => x.id === action.dataset.id); if (!c) return;
      if (!confirm(`Xóa danh mục “${c.name}”? Các giao dịch cũ vẫn được giữ lại.`)) return;
      state.categories = state.categories.filter(x => x.id !== c.id);
      if (entryCategoryId === c.id) entryCategoryId = '';
      saveState(); closeModal(); render(); showToast('Đã xóa danh mục.');
      return;
    }
    if (kind === 'category-filter') { categoryFilter = action.dataset.type; render(); return; }
    if (kind === 'edit-transaction') { const tx = state.transactions.find(x => x.id === action.dataset.id); if (tx) openTransactionModal(tx); return; }
    if (kind === 'delete-transaction') {
      const id = action.dataset.id;
      if (confirm('Bạn có chắc muốn xóa giao dịch này?')) {
        state.transactions = state.transactions.filter(x => x.id !== id);
        saveState(); closeModal(); render(); showToast('Đã xóa giao dịch.');
      }
      return;
    }
    if (kind === 'set-tx-type') {
      const form = $('#transactionForm');
      const selected = action.dataset.type;
      $$('.type-switch button', form).forEach(b => b.classList.toggle('active', b === action));
      refreshTxCategoryOptions(selected);
      return;
    }
    if (kind === 'set-cat-type') {
      const form = $('#categoryForm');
      $$('.type-switch button', form).forEach(b => b.classList.toggle('active', b === action));
      form.elements.type.value = action.dataset.type;
      return;
    }
    if (kind === 'export-json') { exportJSON(); return; }
    if (kind === 'export-csv') { exportCSV(); return; }
    if (kind === 'import-data') { $('#importFile')?.click(); return; }
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (!form.matches('[data-form]')) return;
    event.preventDefault();
    if (form.dataset.form === 'entry-date') { const fd = new FormData(form); entryDate = String(fd.get('date') || dateKey()); closeModal(); render(); return; }
    if (form.dataset.form === 'transaction') {
      const fd = new FormData(form), type = String(fd.get('type')), categoryId = String(fd.get('categoryId') || ''), cat = state.categories.find(c => c.id === categoryId);
      const evaluated = evaluateExpression(calculatorExpression);
      const amount = evaluated !== null ? evaluated : Number(String(fd.get('amount') || '').replace(/[^\d]/g, ''));
      const date = String(fd.get('date') || '');
      if (!Number.isFinite(amount) || amount <= 0) { showToast('Vui lòng nhập số tiền lớn hơn 0.'); return; }
      if (!cat) { showToast('Hãy chọn hoặc tạo một danh mục phù hợp.'); return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { showToast('Vui lòng chọn ngày hợp lệ.'); return; }
      const id = String(fd.get('id') || ''), existing = state.transactions.find(t => t.id === id);
      const tx = { id: id || makeId(), type, amount, categoryId, categoryName: cat.name, date, note: String(fd.get('note') || '').trim(), createdAt: existing?.createdAt || Date.now() };
      if (existing) state.transactions = state.transactions.map(t => (t.id === id ? tx : t)); else state.transactions.push(tx);
      saveState(); closeModal(); render(); showToast(existing ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch mới.');
    }
    if (form.dataset.form === 'category') {
      const fd = new FormData(form), id = String(fd.get('id') || ''), name = String(fd.get('name') || '').trim(), type = String(fd.get('type'));
      const color = String(fd.get('color') || '#8D9B83'), icon = String(fd.get('icon') || '📦').trim() || '📦';
      if (!name) { showToast('Hãy nhập tên danh mục.'); return; }
      if (state.categories.some(c => c.type === type && c.name.toLocaleLowerCase('vi') === name.toLocaleLowerCase('vi') && c.id !== id)) { showToast('Danh mục này đã tồn tại.'); return; }
      if (id) {
        const old = state.categories.find(c => c.id === id);
        state.categories = state.categories.map(c => (c.id === id ? { ...c, name, type, icon, color } : c));
        if (old && old.type !== type) state.transactions.filter(t => t.categoryId === id).forEach(t => { t.categoryId = state.categories.find(x => x.type === t.type && x.name === 'Khác')?.id || ''; t.categoryName = old.name; });
      } else state.categories.push({ id: makeId(), type, name, icon, color });
      categoryFilter = type; entryType = type; entryCategoryId = id || state.categories.find(x => x.type === type && x.name === name)?.id || entryCategoryId;
      saveState(); closeModal(); render(); showToast(id ? 'Đã cập nhật danh mục.' : 'Đã tạo danh mục mới.');
    }
  });

  document.addEventListener('change', event => {
    if (event.target.id === 'overviewMonth' || event.target.id === 'statsMonth') { selectedMonth = event.target.value || monthKey(); render(); }
    if (event.target.id === 'importFile' && event.target.files?.[0]) importFile(event.target.files[0]);
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'entryNote') entryNote = event.target.value;
    if (event.target.name === 'customColor' && $('#categoryForm')) { $('#categoryForm [name="color"]').value = event.target.value; $('#categoryPreviewIcon').style.color = event.target.value; }
    if (event.target.name === 'name' && $('#categoryPreviewName')) $('#categoryPreviewName').textContent = event.target.value || 'Tên danh mục';
  });

  $('#themeBtn').addEventListener('click', () => { state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark'; saveState(); render(); });
  document.addEventListener('click', event => { if (event.target.closest('#privacyBtn')) { hideBalance = !hideBalance; render(); } });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) { showToast('Trên iPhone: mở Chia sẻ → Thêm vào MH chính.'); return; }
    deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice; deferredInstallPrompt = null; $('#installBtn').hidden = true;
  });
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferredInstallPrompt = event; $('#installBtn').hidden = false; });
  window.addEventListener('appinstalled', () => { $('#installBtn').hidden = true; showToast('Đã cài đặt Mộc Chi.'); });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }

  // Disable pinch-to-zoom and double-tap zoom on iOS Safari / WebKit
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(evt => {
    document.addEventListener(evt, e => e.preventDefault(), { passive: false });
  });
  document.addEventListener('touchmove', e => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener('touchend', e => {
    const now = Date.now();
    if (now - lastTouchEnd <= 320) {
      e.preventDefault();
      // Preserve our custom double-tap-to-edit on calendar day cells
      const calBtn = e.target.closest?.('.calendar-day');
      if (calBtn && calBtn.dataset.date) {
        openDayTransactionsModal(calBtn.dataset.date);
      } else {
        e.target.closest?.('button, [role="button"]')?.click?.();
      }
    }
    lastTouchEnd = now;
  }, { passive: false });

  render();
})();
