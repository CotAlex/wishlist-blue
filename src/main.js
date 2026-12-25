const PRODUCTS_BASE = './assets/products/';
const STORAGE_KEY = 'luma-glass-cards-v19';
const MAX_CARDS = 24;

const PRESETS = [
  {
    key: 'kit', image: `${PRODUCTS_BASE}manicure-kit.png?v=5`, collection: 'Manicure set', title: 'Manicure set', material: 'Frost Pouch',
    metaRightTitle: 'Care · Complete', metaRightSub: 'Ready · Clean', leftValue: 'sm', leftLabel: 'size',
    rightValue: 'Nails', rightLabel: 'Tools', action: 'find', searchQueries: ['набор маникюра'],
    imgW: '72%', imgH: '174px',
  },
  {
    key: 'tweezers', image: `${PRODUCTS_BASE}tweezers.png?v=5`, collection: 'Tweezers set', title: 'Tweezers set', material: 'Brushed Steel',
    metaRightTitle: 'Steel · Precision', metaRightSub: 'Set of Three', leftValue: '3-4', leftLabel: 'pcs',
    rightValue: 'Hairs', rightLabel: 'Tools', action: 'find', searchQueries: ['набор пинцетов для бровей'],
    imgW: '78%', imgH: '162px',
  },
  {
    key: 'roller', image: `${PRODUCTS_BASE}dermaroller.png?v=9`, collection: 'Hair dermaroller', title: 'Hair dermaroller', material: 'Clear Glass',
    metaRightTitle: 'Skin · Renewal', metaRightSub: 'Clean · Ready', leftValue: '01', leftLabel: 'pc',
    rightValue: 'Hair', rightLabel: 'Tools', action: 'find', searchQueries: ['мезороллер для волос'],
    imgW: '90%', imgH: '160px',
  },
  {
    key: 'pencils', image: `${PRODUCTS_BASE}pencils.png?v=11`, collection: 'Gel/Calligraphy pens', title: 'Gel/Calligraphy pens', material: 'Clear Plastic',
    metaRightTitle: 'Gel · Calligraphy', metaRightSub: 'Smooth · Set', leftValue: 'sm', leftLabel: 'size',
    rightValue: 'Write', rightLabel: 'Tools', action: 'find',
    searchQueries: ['гелевые ручки', 'ручки для каллиграфии', 'механические карандаши'],
    imgW: '80%', imgH: '164px',
  },
  {
    key: 'shampoo', image: `${PRODUCTS_BASE}shampoo-pair.png?v=2`, collection: 'Zinc shampoo', title: 'Zinc shampoo', material: 'Chrome Pair',
    metaRightTitle: 'Hair · Clean', metaRightSub: 'Zinc · Care', leftValue: '02', leftLabel: 'pcs',
    rightValue: 'Hair', rightLabel: 'Care', action: 'find', searchQueries: ['шампуни с цинком', 'Низорал шампунь'],
    imgW: '76%', imgH: '178px',
  },
  {
    key: 'loofah', image: `${PRODUCTS_BASE}loofah-cut.png?v=2`, collection: 'Bath sponge', title: 'Bath sponge', material: 'Mesh Net',
    metaRightTitle: 'Body · Clean', metaRightSub: 'Mesh · Care', leftValue: '01', leftLabel: 'pc',
    rightValue: 'Body', rightLabel: 'Care', action: 'find', searchQueries: ['мочалка для тела', 'мочалка сетка для душа'],
    imgW: '78%', imgH: '184px',
  },
];

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

const els = {
  grid: document.getElementById('cardsGrid'),
  empty: document.getElementById('emptyState'),
  topAdd: document.getElementById('topAddBtn'),
  emptyAdd: document.getElementById('emptyAddBtn'),
  modal: document.getElementById('cardModal'),
  modalTitle: document.getElementById('modalTitle'),
  closeModal: document.getElementById('closeModalBtn'),
  cancelModal: document.getElementById('cancelModalBtn'),
  form: document.getElementById('cardForm'),
  formError: document.getElementById('formError'),
  previewImg: document.getElementById('modalPreviewImg'),
  previewName: document.getElementById('modalPreviewName'),
  fileInput: document.getElementById('pngFileInput'),
  dropzone: document.getElementById('dropzone'),
  presetPicker: document.getElementById('presetPicker'),
  modalSubmit: document.getElementById('modalSubmitBtn'),
  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toastMessage'),
  toastActions: document.getElementById('toastActions'),
  toastClose: document.getElementById('toastClose'),
  miniLeftValue: document.getElementById('miniLeftValue'),
  miniLeftLabel: document.getElementById('miniLeftLabel'),
  miniRightValue: document.getElementById('miniRightValue'),
  miniRightLabel: document.getElementById('miniRightLabel'),
  findSheet: document.getElementById('findSheet'),
  findQueries: document.getElementById('findQueries'),
  findHint: document.getElementById('findHint'),
};

function cloneInitialCards() {
  return PRESETS.map((p, i) => ({
    ...p, searchQueries: [...p.searchQueries], searchQuery: p.searchQueries[0],
    id: `starter-${p.key}`, active: i === 0, favorite: i === 0,
  }));
}

function parseQueryList(raw) {
  const source = Array.isArray(raw) ? raw.join('\n') : String(raw || '');
  const seen = new Set();
  const list = [];
  source.split(/[\n;]+/).forEach((part) => {
    const q = part.replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!q) return;
    const key = q.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    list.push(q);
  });
  return list.slice(0, 8);
}

function defaultRussianQuery(item = {}) {
  const hay = `${item.title || ''} ${item.collection || ''} ${item.material || ''}`.toLowerCase();
  if (hay.includes('manicur') || hay.includes('маникюр')) return 'набор маникюра';
  if (hay.includes('tweezer') || hay.includes('пинцет')) return 'набор пинцетов для бровей';
  if (hay.includes('dermaroller') || hay.includes('roller') || hay.includes('мезороллер')) return 'мезороллер для волос';
  if (hay.includes('caligraph') || hay.includes('gel') || hay.includes('гелев') || hay.includes('каллиграф')) return 'гелевые ручки';
  if (hay.includes('loofah') || hay.includes('sponge') || hay.includes('мочалк')) return 'мочалка для тела';
  if (hay.includes('shampoo') || hay.includes('шампун') || hay.includes('zinc') || hay.includes('цинк')) return 'шампуни с цинком';
  if (hay.includes('pencil') || hay.includes('карандаш')) return 'механический карандаш';
  if (hay.includes('pen') || hay.includes('ручк')) return 'набор ручек';
  return 'набор маникюра';
}

function getCardQueries(item = {}) {
  const fromList = parseQueryList(item.searchQueries).filter((q) => /[а-яё]/i.test(q));
  if (fromList.length) return fromList;
  const single = String(item.searchQuery || '').trim();
  if (/[а-яё]/i.test(single)) return [single];
  return [defaultRussianQuery(item)];
}

function normalizeCard(item) {
  if (!item || typeof item !== 'object') return null;
  if (typeof item.id !== 'string' || typeof item.title !== 'string' || typeof item.image !== 'string') return null;
  const queries = getCardQueries(item);
  return { ...item, action: 'find', searchQueries: queries, searchQuery: queries[0] };
}

function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneInitialCards();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return cloneInitialCards();
    return parsed.map(normalizeCard).filter(Boolean).slice(0, MAX_CARDS);
  } catch {
    return cloneInitialCards();
  }
}

let cards = loadCards();
let storageWarned = false;

function persistCards() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    if (!storageWarned) {
      storageWarned = true;
      showToast('Изменения видны сейчас, но не поместились в памяти браузера. Уменьши количество загруженных PNG.');
    }
  }
}

const uiState = {
  openMenuId: null,
  editingId: null,
  selectedImage: PRESETS[0].image,
  presetCursor: 0,
  lastFocus: null,
  modalOpen: false,
  findOpen: false,
  findCard: null,
  findQueries: [],
};

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>'"]/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  })[ch]);
}
function uid() {
  return `card-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function iconUse(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function uniqueTitle(base) {
  const clean = String(base || 'Liquid Object').trim();
  if (!cards.some((c) => c.title === clean)) return clean;
  const numericMatch = clean.match(/^(.*?)(\d+)$/);
  if (numericMatch) {
    let n = Number(numericMatch[2]) + 1;
    let candidate = `${numericMatch[1]}${n}`;
    while (cards.some((c) => c.title === candidate)) {
      n += 1;
      candidate = `${numericMatch[1]}${n}`;
    }
    return candidate;
  }
  let n = 2;
  let candidate = `${clean} ${n}`;
  while (cards.some((c) => c.title === candidate)) {
    n += 1;
    candidate = `${clean} ${n}`;
  }
  return candidate;
}

function cardTemplate(c, animateId) {
  const safeId = escapeHTML(c.id);
  const open = uiState.openMenuId === c.id;
  return `
    <article class="glass-card${c.active ? ' is-active' : ''}${animateId === c.id ? ' card-enter' : ''}${open ? ' menu-open' : ''}" data-id="${safeId}">
      <div class="card-backdrop" aria-hidden="true"></div>
      <div class="card-bloom" aria-hidden="true"></div>
      <div class="card-specular" aria-hidden="true"></div>
      <div class="card-content">
        <span class="card-grabber" aria-hidden="true"></span>
        <div class="card-top">
          <h3 class="card-title">${escapeHTML(c.collection || 'My Objects')}</h3>
          <div class="card-top-actions">
            <button type="button" class="card-icon-btn plus-btn" data-action="add-from-card" aria-label="Новая карточка на основе этого объекта" title="Новая карточка">${iconUse('plus')}</button>
            <button type="button" class="card-icon-btn more-btn" data-action="menu" aria-label="Действия карточки" aria-expanded="${open}" title="Действия">${iconUse('more')}</button>
          </div>
        </div>
        <div class="product-stage">
          <div class="product-halo" aria-hidden="true"></div>
          <img class="product-img" src="${escapeHTML(c.image)}" alt="${escapeHTML(c.title)}" style="--img-w: ${escapeHTML(c.imgW || '78%')}; --img-h: ${escapeHTML(c.imgH || '172px')}" draggable="false">
        </div>
        <div class="liquid-dock">
          <div class="goo-layer" aria-hidden="true"><i class="goo-blob left"></i><i class="goo-blob mid"></i><i class="goo-blob right"></i></div>
          <div class="dock-labels">
            <div class="dock-stat"><strong>${escapeHTML(c.leftValue || '—')}</strong><span>${escapeHTML(c.leftLabel || 'Value')}</span></div>
            <button type="button" class="dock-action" data-action="find"><span>find</span><i class="status-pip" aria-hidden="true"></i></button>
            <div class="dock-stat"><strong>${escapeHTML(c.rightValue || '—')}</strong><span>${escapeHTML(c.rightLabel || 'State')}</span></div>
          </div>
        </div>
      </div>
      <div class="card-menu" ${open ? '' : 'hidden'} aria-label="Действия карточки">
        <button type="button" data-action="edit">${iconUse('edit')}<span>Изменить детали</span></button>
        <button type="button" data-action="duplicate">${iconUse('copy')}<span>Дублировать объект</span></button>
        <button type="button" data-action="move-left">${iconUse('left')}<span>Переместить раньше</span></button>
        <button type="button" data-action="move-right">${iconUse('right')}<span>Переместить позже</span></button>
        <button type="button" data-action="favorite">${iconUse('star')}<span>${c.favorite ? 'Убрать из избранного' : 'В избранное'}</span></button>
        <div class="menu-sep" aria-hidden="true"></div>
        <button type="button" class="danger" data-action="delete">${iconUse('trash')}<span>Удалить карточку</span></button>
      </div>
    </article>`;
}

function measureTextWidth(el) {
  if (!el || el.clientWidth === 0) return 0;
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width;
}

function fitStrongText(strong, maxWidth, startSize, minSize) {
  if (!strong) return;
  strong.style.fontSize = `${startSize}px`;
  if (strong.clientWidth === 0) return;
  let size = startSize;
  while (measureTextWidth(strong) > maxWidth && size > minSize) {
    size -= 0.5;
    strong.style.fontSize = `${size}px`;
  }
}

function fitCardTitles() {
  document.querySelectorAll('.card-title').forEach((el) => {
    if (el.clientWidth === 0) return;
    el.style.fontSize = '23px';
    let size = 23;
    while (el.scrollWidth > el.clientWidth && size > 18) {
      size -= 0.5;
      el.style.fontSize = `${size}px`;
    }
  });
}

function fitDockStats() {
  fitCardTitles();
  document.querySelectorAll('.dock-stat').forEach((stat) => {
    const strong = stat.querySelector('strong');
    const maxW = Math.max(32, stat.clientWidth - 20);
    fitStrongText(strong, maxW, 25, 14);
  });
}

function renderCards({ animateId = null, flashId = null } = {}) {
  els.grid.innerHTML = cards.map((c) => cardTemplate(c, animateId)).join('');
  els.grid.hidden = cards.length === 0;
  els.empty.hidden = cards.length !== 0;
  fitDockStats();
  requestAnimationFrame(fitDockStats);
  requestAnimationFrame(() => {
    if (flashId) {
      const node = els.grid.querySelector(`[data-id="${CSS.escape(flashId)}"]`);
      if (node) {
        node.classList.add('card-flash');
        setTimeout(() => node.classList.remove('card-flash'), 950);
      }
    }
  });
}

function closeMenus() {
  uiState.openMenuId = null;
  document.querySelectorAll('.card-menu').forEach((m) => { m.hidden = true; });
  document.querySelectorAll('.glass-card').forEach((c) => c.classList.remove('menu-open'));
  document.querySelectorAll('[data-action="menu"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
}

function toggleMenu(id) {
  const next = uiState.openMenuId === id ? null : id;
  closeMenus();
  if (!next) return;
  uiState.openMenuId = next;
  const cardEl = els.grid.querySelector(`[data-id="${CSS.escape(next)}"]`);
  if (!cardEl) return;
  cardEl.classList.add('menu-open');
  cardEl.querySelector('.card-menu').hidden = false;
  cardEl.querySelector('[data-action="menu"]')?.setAttribute('aria-expanded', 'true');
}

els.grid.addEventListener('click', (e) => {
  const button = e.target.closest('[data-action]');
  if (!button) return;
  const cardEl = button.closest('.glass-card');
  const id = cardEl?.dataset.id;
  const card = cards.find((c) => c.id === id);
  if (!card) return;
  const action = button.dataset.action;

  if (action === 'find') {
    closeMenus();
    openFindSheet(card);
  } else if (action === 'add-from-card') {
    closeMenus();
    openModal('create', null, card);
  } else if (action === 'menu') {
    toggleMenu(id);
  } else if (action === 'edit') {
    closeMenus();
    openModal('edit', id);
  } else if (action === 'duplicate') {
    closeMenus();
    openModal('create', null, card);
  } else if (action === 'favorite') {
    card.favorite = !card.favorite;
    closeMenus();
    persistCards();
    renderCards();
    showToast(card.favorite ? `«${card.title}» отмечен как избранный` : `«${card.title}» убран из избранного`);
  } else if (action === 'move-left' || action === 'move-right') {
    const idx = cards.findIndex((c) => c.id === id);
    const target = action === 'move-left' ? idx - 1 : idx + 1;
    closeMenus();
    if (target >= 0 && target < cards.length) {
      [cards[idx], cards[target]] = [cards[target], cards[idx]];
      persistCards();
      renderCards({ flashId: id });
    }
  } else if (action === 'delete') {
    const index = cards.findIndex((c) => c.id === id);
    const removed = cards[index];
    cards.splice(index, 1);
    closeMenus();
    persistCards();
    renderCards();
    showToast(`«${removed.title}» удалена`, [{
      label: 'Вернуть',
      handler: () => {
        cards.splice(Math.min(index, cards.length), 0, removed);
        persistCards();
        renderCards({ animateId: removed.id, flashId: removed.id });
      },
    }]);
  }
});

els.grid.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && uiState.openMenuId) {
    const id = uiState.openMenuId;
    closeMenus();
    els.grid.querySelector(`[data-id="${CSS.escape(id)}"] [data-action="menu"]`)?.focus();
  }
});

/* Gentle optical response to cursor */
els.grid.addEventListener('pointermove', (e) => {
  if (reducedMotionQuery.matches || e.pointerType === 'touch') return;
  const cardEl = e.target.closest('.glass-card');
  if (!cardEl) return;
  const r = cardEl.getBoundingClientRect();
  const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  cardEl.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
  cardEl.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  cardEl.style.setProperty('--ry', `${((px - 0.5) * 4.5).toFixed(2)}deg`);
  cardEl.style.setProperty('--rx', `${((0.5 - py) * 3.8).toFixed(2)}deg`);
  cardEl.style.setProperty('--img-x', `${((px - 0.5) * 6).toFixed(1)}px`);
  cardEl.style.setProperty('--img-y', `${((py - 0.5) * 4).toFixed(1)}px`);
});
els.grid.addEventListener('pointerout', (e) => {
  const cardEl = e.target.closest('.glass-card');
  if (!cardEl || (e.relatedTarget && cardEl.contains(e.relatedTarget))) return;
  cardEl.style.setProperty('--rx', '0deg');
  cardEl.style.setProperty('--ry', '0deg');
  cardEl.style.setProperty('--img-x', '0px');
  cardEl.style.setProperty('--img-y', '0px');
  cardEl.style.setProperty('--mx', '72%');
  cardEl.style.setProperty('--my', '18%');
});

els.topAdd.addEventListener('pointermove', (e) => {
  const r = els.topAdd.getBoundingClientRect();
  els.topAdd.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(0)}%`);
  els.topAdd.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(0)}%`);
});

let lastScrollY = window.scrollY;
let scrollTicking = false;
function updateTopAddVisibility() {
  const y = window.scrollY;
  const dy = y - lastScrollY;
  if (y < 48) {
    els.topAdd.classList.remove('is-scroll-hidden');
    lastScrollY = y;
  } else if (dy > 6) {
    els.topAdd.classList.add('is-scroll-hidden');
    lastScrollY = y;
  } else if (dy < -6) {
    els.topAdd.classList.remove('is-scroll-hidden');
    lastScrollY = y;
  }
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateTopAddVisibility);
  }
}, { passive: true });

document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.card-menu') && !e.target.closest('[data-action="menu"]')) closeMenus();
});

document.addEventListener('keydown', (e) => {
  const tag = e.target?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;
  if (!typing && !uiState.modalOpen && !uiState.findOpen && e.key === '+' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    openModal('create');
  }
});

/* «find» plashka — smooth glass sheet with text-only Ozon / Wildberries links */
let findCloseTimer = 0;
function marketplaceUrl(market, query) {
  const q = encodeURIComponent(query);
  return market === 'ozon'
    ? `https://www.ozon.ru/search/?text=${q}&from_global=true`
    : `https://www.wildberries.ru/catalog/0/search.aspx?search=${q}`;
}

function syncFindLinks(query) {
  els.findSheet.querySelectorAll('[data-market]').forEach((link) => {
    link.href = marketplaceUrl(link.dataset.market, query);
  });
}

function selectFindQuery(index) {
  const queries = uiState.findQueries;
  if (!queries.length || index < 0 || index >= queries.length) return;
  syncFindLinks(queries[index]);
  els.findQueries.querySelectorAll('.find-chip').forEach((chip, i) => {
    const selected = i === index;
    chip.classList.toggle('is-selected', selected);
    chip.setAttribute('aria-pressed', String(selected));
  });
}

function openFindSheet(card) {
  if (!card) return;
  clearTimeout(findCloseTimer);
  closeMenus();
  uiState.findCard = card;
  uiState.lastFocus = document.activeElement;
  const queries = getCardQueries(card);
  uiState.findQueries = queries;
  const multiple = queries.length > 1;
  els.findHint.hidden = !multiple;
  els.findQueries.classList.toggle('is-single', !multiple);
  els.findQueries.innerHTML = queries.map((q, i) => `
    <button type="button" class="find-chip${i === 0 ? ' is-selected' : ''}" data-query-index="${i}" aria-pressed="${i === 0}">${escapeHTML(q)}</button>
  `).join('');
  syncFindLinks(queries[0]);
  uiState.findOpen = true;
  els.findSheet.hidden = false;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (uiState.findOpen) els.findSheet.classList.add('is-open');
  }));
  els.findQueries.querySelector('.find-chip')?.focus({ preventScroll: true });
}

function closeFindSheet({ restoreFocus = true } = {}) {
  if (!uiState.findOpen && els.findSheet.hidden) return;
  uiState.findOpen = false;
  els.findSheet.classList.remove('is-open');
  if (els.modal.hidden) document.body.classList.remove('modal-open');
  clearTimeout(findCloseTimer);
  findCloseTimer = setTimeout(() => {
    if (!uiState.findOpen) els.findSheet.hidden = true;
  }, 370);
  if (restoreFocus) uiState.lastFocus?.focus?.({ preventScroll: true });
}

els.findSheet.addEventListener('click', (e) => {
  const chip = e.target.closest('.find-chip[data-query-index]');
  if (chip) {
    selectFindQuery(Number(chip.dataset.queryIndex));
    return;
  }
  const link = e.target.closest('[data-market]');
  if (link) {
    closeFindSheet({ restoreFocus: false });
    return;
  }
  if (e.target === els.findSheet) closeFindSheet();
});

window.addEventListener('pageshow', () => {
  if (uiState.findOpen) {
    uiState.findOpen = false;
    els.findSheet.classList.remove('is-open');
    els.findSheet.hidden = true;
    document.body.classList.remove('modal-open');
  }
});

/* Modal — autofill, preset picker and PNG upload preserved */
function renderPresetPicker() {
  els.presetPicker.innerHTML = PRESETS.map((p, index) => `
    <button type="button" class="preset-btn" data-preset-index="${index}" aria-label="Выбрать: ${escapeHTML(p.title)}" title="${escapeHTML(p.title)}">
      <img src="${p.image}" alt="" loading="lazy">
    </button>`).join('');
}

function syncModalSelectionUI() {
  els.previewImg.src = uiState.selectedImage;
  els.presetPicker.querySelectorAll('.preset-btn').forEach((btn) => {
    const preset = PRESETS[Number(btn.dataset.presetIndex)];
    const active = preset.image === uiState.selectedImage;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function syncMiniDockPreview() {
  const val = (name) => String(els.form.elements.namedItem(name)?.value || '').trim();
  els.miniLeftValue.textContent = val('leftValue') || '—';
  els.miniLeftLabel.textContent = val('leftLabel') || '—';
  els.miniRightValue.textContent = val('rightValue') || '—';
  els.miniRightLabel.textContent = val('rightLabel') || '—';
  els.previewName.textContent = val('collection') || val('title') || 'Liquid Object';
  [els.miniLeftValue, els.miniRightValue].forEach((strong) => fitStrongText(strong, 50, 21, 12));
  requestAnimationFrame(() => [els.miniLeftValue, els.miniRightValue].forEach((strong) => fitStrongText(strong, 50, 21, 12)));
}

function fillModalFields(data) {
  const defaults = { ...PRESETS[0], ...data };
  const fields = ['collection', 'material', 'metaRightTitle', 'metaRightSub', 'leftValue', 'leftLabel', 'rightValue', 'rightLabel'];
  fields.forEach((name) => {
    const input = els.form.elements.namedItem(name);
    if (input) input.value = defaults[name] ?? '';
  });
  const titleInput = els.form.elements.namedItem('title');
  if (titleInput) {
    titleInput.value = data.title || data.collection || defaults.title || '';
    delete titleInput.dataset.touched;
  }
  const queryInput = els.form.elements.namedItem('searchQueries');
  if (queryInput) queryInput.value = getCardQueries(data).join('\n');
  uiState.selectedImage = defaults.image || PRESETS[0].image;
  uiState.selectedImgSize = { imgW: defaults.imgW, imgH: defaults.imgH };
  els.formError.hidden = true;
  syncModalSelectionUI();
  syncMiniDockPreview();
}

function openModal(mode = 'create', cardId = null, sourceCard = null) {
  closeMenus();
  uiState.lastFocus = document.activeElement;
  uiState.editingId = mode === 'edit' ? cardId : null;
  const card = uiState.editingId ? cards.find((c) => c.id === cardId) : null;

  let base;
  if (card) {
    base = card;
  } else if (sourceCard) {
    base = { ...sourceCard, title: uniqueTitle(sourceCard.title) };
  } else {
    const preset = PRESETS[uiState.presetCursor % PRESETS.length];
    uiState.presetCursor += 1;
    base = { ...preset, title: uniqueTitle(preset.title) };
  }

  els.modalTitle.textContent = card ? 'Настроить объект' : 'Новая карточка';
  els.modalSubmit.textContent = card ? 'Сохранить изменения' : 'Создать карточку';
  fillModalFields(base);

  uiState.modalOpen = true;
  els.modal.hidden = false;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => els.form.elements.namedItem('collection')?.focus());
}

function closeModal() {
  if (els.modal.hidden) return;
  els.modal.hidden = true;
  uiState.modalOpen = false;
  document.body.classList.remove('modal-open');
  uiState.lastFocus?.focus?.({ preventScroll: true });
}

els.topAdd.addEventListener('click', () => openModal('create'));
els.emptyAdd.addEventListener('click', () => openModal('create'));
els.closeModal.addEventListener('click', closeModal);
els.cancelModal.addEventListener('click', closeModal);
els.modal.addEventListener('click', (e) => { if (e.target === els.modal) closeModal(); });

els.form.addEventListener('input', (e) => {
  els.formError.hidden = true;
  syncMiniDockPreview();
  if (e.target?.name === 'collection') {
    const titleField = els.form.elements.namedItem('title');
    if (titleField && (!titleField.dataset.touched || titleField.dataset.touched !== '1')) {
      titleField.value = e.target.value;
    }
  }
  if (e.target?.name === 'title') e.target.dataset.touched = '1';
});

els.presetPicker.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-preset-index]');
  if (!btn) return;
  const preset = PRESETS[Number(btn.dataset.presetIndex)];
  uiState.selectedImage = preset.image;
  uiState.selectedImgSize = { imgW: preset.imgW, imgH: preset.imgH };
  ['collection', 'material', 'metaRightTitle', 'metaRightSub', 'leftValue', 'leftLabel', 'rightValue', 'rightLabel'].forEach((key) => {
    const field = els.form.elements.namedItem(key);
    if (field) field.value = preset[key];
  });
  const queryField = els.form.elements.namedItem('searchQueries');
  if (queryField) queryField.value = getCardQueries(preset).join('\n');
  const titleField = els.form.elements.namedItem('title');
  titleField.value = preset.title;
  delete titleField.dataset.touched;
  syncModalSelectionUI();
  syncMiniDockPreview();
});

function processImageFile(file) {
  els.formError.hidden = true;
  if (!file || !file.type.startsWith('image/')) {
    showToast('Выбери файл изображения — лучше всего PNG с прозрачным фоном.');
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    showToast('Файл больше 8 МБ. Выбери изображение поменьше.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxSide = 680;
      const ratio = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * ratio));
      const h = Math.max(1, Math.round(img.naturalHeight * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      uiState.selectedImage = canvas.toDataURL('image/png');
      uiState.selectedImgSize = null;
      uiState.selectedImgSize = null;
      syncModalSelectionUI();
      showToast('PNG добавлен в превью — осталось нажать «Создать карточку».');
    };
    img.onerror = () => showToast('Не удалось прочитать изображение. Попробуй другой файл.');
    img.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}

els.fileInput.addEventListener('change', () => {
  const file = els.fileInput.files?.[0];
  if (file) processImageFile(file);
  els.fileInput.value = '';
});
['dragenter', 'dragover'].forEach((type) => els.dropzone.addEventListener(type, (e) => {
  e.preventDefault();
  els.dropzone.classList.add('is-dragging');
}));
['dragleave', 'drop'].forEach((type) => els.dropzone.addEventListener(type, (e) => {
  e.preventDefault();
  els.dropzone.classList.remove('is-dragging');
}));
els.dropzone.addEventListener('drop', (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file) processImageFile(file);
});

els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const get = (name) => String(els.form.elements.namedItem(name)?.value || '').trim();
  const collection = get('collection');
  if (!collection) {
    els.formError.textContent = 'Укажи название — оно появится сверху на карточке.';
    els.formError.hidden = false;
    els.form.elements.namedItem('collection')?.focus();
    return;
  }
  const parsedQueries = parseQueryList(get('searchQueries'));
  const nonRussian = parsedQueries.find((q) => !/[а-яё]/i.test(q));
  if (nonRussian) {
    els.formError.textContent = `Запрос «${nonRussian}» должен быть на русском — так Ozon и Wildberries найдут нужный товар.`;
    els.formError.hidden = false;
    els.form.elements.namedItem('searchQueries')?.focus();
    return;
  }
  const searchQueries = parsedQueries.length ? parsedQueries : [defaultRussianQuery({ title: get('title') || collection, collection })];
  const title = get('title') || collection;
  const payload = {
    collection, title, material: get('material') || 'Glass Edition',
    metaRightTitle: get('metaRightTitle') || 'Live · Connected', metaRightSub: get('metaRightSub') || 'Ready',
    leftValue: get('leftValue') || '—', leftLabel: get('leftLabel') || 'Size', action: 'find',
    rightValue: get('rightValue') || '—', rightLabel: get('rightLabel') || 'State', image: uiState.selectedImage,
    searchQueries, searchQuery: searchQueries[0],
  };

  if (uiState.editingId) {
    const updatedId = uiState.editingId;
    const idx = cards.findIndex((c) => c.id === updatedId);
    if (idx >= 0) cards[idx] = { ...cards[idx], ...payload };
    closeModal();
    persistCards();
    renderCards({ flashId: updatedId });
    showToast('Карточка обновлена');
    return;
  }

  if (cards.length >= MAX_CARDS) {
    els.formError.textContent = `Максимум ${MAX_CARDS} карточек на экране. Удали лишнюю через меню «…».`;
    els.formError.hidden = false;
    return;
  }
  const newCard = { ...payload, id: uid(), active: false, favorite: false };
  cards.push(newCard);
  persistCards();
  closeModal();
  renderCards({ animateId: newCard.id, flashId: newCard.id });
  requestAnimationFrame(() => setTimeout(() => {
    els.grid.querySelector(`[data-id="${CSS.escape(newCard.id)}"]`)?.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth', block: 'center' });
  }, 80));
  showToast(`«${newCard.title}» создан`);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && uiState.findOpen) closeFindSheet();
  if (e.key === 'Escape' && !els.modal.hidden) closeModal();
  if (e.key === 'Tab' && uiState.findOpen) {
    const focusables = [...els.findSheet.querySelectorAll('button:not([disabled]), a[href]')].filter((el) => el.offsetParent !== null);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  }
  if (e.key === 'Tab' && !els.modal.hidden) {
    const focusables = [...els.modal.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

let toastTimer = 0;
function showToast(message, actions = []) {
  clearTimeout(toastTimer);
  els.toastMessage.textContent = message;
  els.toastActions.innerHTML = '';
  actions.forEach((action) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      els.toast.hidden = true;
      action.handler();
    });
    els.toastActions.appendChild(btn);
  });
  els.toast.hidden = false;
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 6500);
}
els.toastClose.addEventListener('click', () => {
  clearTimeout(toastTimer);
  els.toast.hidden = true;
});

try { localStorage.removeItem('luma-font-choice'); localStorage.removeItem('luma-font-bar-hidden'); localStorage.removeItem('luma-glass-cards-v1'); localStorage.removeItem('luma-glass-cards-v2'); localStorage.removeItem('luma-glass-cards-v3'); localStorage.removeItem('luma-glass-cards-v4'); localStorage.removeItem('luma-glass-cards-v5'); localStorage.removeItem('luma-glass-cards-v6'); localStorage.removeItem('luma-glass-cards-v7'); localStorage.removeItem('luma-glass-cards-v8'); localStorage.removeItem('luma-glass-cards-v9'); localStorage.removeItem('luma-glass-cards-v10'); localStorage.removeItem('luma-glass-cards-v11'); localStorage.removeItem('luma-glass-cards-v12'); localStorage.removeItem('luma-glass-cards-v13'); localStorage.removeItem('luma-glass-cards-v14'); localStorage.removeItem('luma-glass-cards-v15'); localStorage.removeItem('luma-glass-cards-v16'); localStorage.removeItem('luma-glass-cards-v17'); localStorage.removeItem('luma-glass-cards-v18'); } catch {}
window.addEventListener('resize', fitDockStats);
if (document.fonts?.ready) document.fonts.ready.then(fitDockStats).catch(() => {});
renderPresetPicker();
renderCards();
