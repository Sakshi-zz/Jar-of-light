(function () {
  'use strict';

  const STORAGE_KEY = 'jar-of-light-v1';
  const OWNER_KEY = 'jar-of-light-owner';
  const GIPHY_KEY_STORAGE = 'jar-of-light-giphy-key';
  const BASE_URL_KEY = 'jar-of-light-base-url';
  const PHOTO_OPTIMIZE_THRESHOLD = 250 * 1024;
  const PHOTO_MAX_DIMENSION = 1000;
  const LONG_URL_WARN_LENGTH = 32000;
  const MAX_REMOTE_URL_LEN = 2048;
  const MAX_CAPTION_LEN = 140;
  const FULL_GLOW_COUNT = 12;
  const SAFE_MEDIA = /^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+=*$/;
  const CATS = {
    moment: { emoji: '✨', label: 'Moment', color: '#ffd27a' },
    win:    { emoji: '🏆', label: 'Win',    color: '#ffb347' },
    person: { emoji: '❤️', label: 'Person', color: '#ff7d8a' },
    place:  { emoji: '🌍', label: 'Place',  color: '#6fd3ff' },
    lesson: { emoji: '🌱', label: 'Lesson', color: '#88e08a' },
    funny:  { emoji: '😂', label: 'Funny',  color: '#c79bff' },
  };

  const $ = id => document.getElementById(id);
  const jar = $('jar');
  const jarShell = $('jarShell');
  const jarControls = $('jarControls');
  const jarCount = $('jarCount');
  const glowMeterFill = $('glowMeterFill');
  const jarGlowLabel = $('jarGlowLabel');
  const filterBar = $('filterBar');
  const surpriseBtn = $('surpriseBtn');
  const input = $('memoryInput');
  const charCount = $('charCount');
  const categorySelect = $('categorySelect');
  const addBtn = $('addBtn');
  const attachBtn = $('attachBtn');
  const gifBtn = $('gifBtn');
  const mediaInput = $('mediaInput');
  const mediaPreview = $('mediaPreview');
  const mediaPreviewImg = $('mediaPreviewImg');
  const mediaPreviewName = $('mediaPreviewName');
  const mediaClearBtn = $('mediaClearBtn');
  const gifModal = $('gifModal');
  const gifModalClose = $('gifModalClose');
  const gifTabUrl = $('gifTabUrl');
  const gifTabSearch = $('gifTabSearch');
  const gifPanelUrl = $('gifPanelUrl');
  const gifPanelSearch = $('gifPanelSearch');
  const gifUrlInput = $('gifUrlInput');
  const gifUrlUseBtn = $('gifUrlUseBtn');
  const gifUrlPreview = $('gifUrlPreview');
  const gifUrlPreviewImg = $('gifUrlPreviewImg');
  const gifUrlStatus = $('gifUrlStatus');
  const gifKeySetup = $('gifKeySetup');
  const gifKeyInput = $('gifKeyInput');
  const gifKeySaveBtn = $('gifKeySaveBtn');
  const gifSearchUi = $('gifSearchUi');
  const gifSearchInput = $('gifSearchInput');
  const gifSearchBtn = $('gifSearchBtn');
  const gifSearchStatus = $('gifSearchStatus');
  const gifTrendingBtn = $('gifTrendingBtn');
  const gifKeyClearBtn = $('gifKeyClearBtn');
  const gifGrid = $('gifGrid');
  const giftLinkModal = $('giftLinkModal');
  const giftLinkClose = $('giftLinkClose');
  const giftLinkStatus = $('giftLinkStatus');
  const giftBaseWrap = $('giftBaseWrap');
  const giftBaseUrl = $('giftBaseUrl');
  const giftLinkOutput = $('giftLinkOutput');
  const giftLinkCount = $('giftLinkCount');
  const giftLinkItems = $('giftLinkItems');
  const giftCopyBtn = $('giftCopyBtn');
  const giftOpenBtn = $('giftOpenBtn');
  const giftShareBtn = $('giftShareBtn');
  const emptyHint = $('emptyHint');
  const emptyTitle = $('emptyTitle');
  const emptySub = $('emptySub');
  const ownerName = $('ownerName');
  const modal = $('modal');
  const modalCard = $('modalCard');
  const modalEmoji = $('modalEmoji');
  const modalMedia = $('modalMedia');
  const modalText = $('modalText');
  const modalMeta = $('modalMeta');
  const modalStar = $('modalStar');
  const modalDel = $('modalDel');
  const modalClose = $('modalClose');
  const slideshow = $('slideshow');
  const slideCard = $('slideCard');
  const slideProgressFill = $('slideProgressFill');
  const slideMedia = $('slideMedia');
  const slideCaption = $('slideCaption');
  const slideCounter = $('slideCounter');
  const slidePrev = $('slidePrev');
  const slideNext = $('slideNext');
  const nyBanner = $('nyBanner');
  const nyInner = $('nyInner');
  const countdown = $('countdown');
  const toastEl = $('toast');

  let memories = [];
  let giftData = null;
  let giftMode = false;
  let selectedMedia = null;
  let selectedMediaUrl = null;
  let selectedRemoteMedia = null;
  let activeFilter = 'all';
  let openIndex = -1;
  let slideIndex = 0;
  let toastTimer = null;
  let urlPreviewTimer = null;
  let giphyLoaded = false;
  let currentGiftPayload = null;
  let currentGiftEncoded = '';
  let currentGiftUrl = '';

  function showToast(message, isError = false) {
    toastEl.textContent = message;
    toastEl.classList.toggle('error', isError);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  function isSafeRemoteUrl(value) {
    if (typeof value !== 'string' || value.length > MAX_REMOTE_URL_LEN) return false;
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function isSafeMedia(value) {
    if (typeof value !== 'string') return false;
    if (value.startsWith('data:')) {
      return SAFE_MEDIA.test(value);
    }
    return isSafeRemoteUrl(value);
  }

  function normalizeMemories(list) {
    return list
      .filter(memory => memory && typeof memory.text === 'string')
      .map(memory => ({
        text: memory.text.slice(0, 2000),
        category: CATS[memory.category] ? memory.category : 'moment',
        ts: typeof memory.ts === 'number' ? memory.ts : Date.now(),
        best: memory.best === true,
        ...(isSafeMedia(memory.media) ? { media: memory.media } : {}),
      }));
  }

  function loadMemories() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      return Array.isArray(stored) ? normalizeMemories(stored) : [];
    } catch {
      return [];
    }
  }

  function saveMemories() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
      return true;
    } catch (error) {
      console.error('Could not save memories.', error);
      showToast('Could not save jar. Browser storage may be full.', true);
      return false;
    }
  }

  function bytesToBase64Url(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(encoded) {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    return Uint8Array.from(atob(padded), character => character.charCodeAt(0));
  }

  async function compressBytes(bytes) {
    if (typeof CompressionStream !== 'function') return null;
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      const buffer = await new Response(stream).arrayBuffer();
      return new Uint8Array(buffer);
    } catch {
      return null;
    }
  }

  async function decompressBytes(bytes) {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('This browser cannot open compressed gift links.');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const buffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(buffer);
  }

  async function decodeGift(encoded) {
    const rawBytes = encoded.startsWith('z1.')
      ? await decompressBytes(base64UrlToBytes(encoded.slice(3)))
      : base64UrlToBytes(encoded);
    return JSON.parse(new TextDecoder().decode(rawBytes));
  }

  async function readGiftFromUrl() {
    const encoded = new URLSearchParams(window.location.hash.slice(1)).get('gift');
    if (!encoded) return null;
    try {
      const data = await decodeGift(encoded);
      if (data.version !== 1 || !Array.isArray(data.memories)) {
        throw new Error('Unsupported gift link.');
      }
      return {
        recipient: typeof data.recipient === 'string' ? data.recipient.slice(0, 80) : 'you',
        year: Number.isInteger(data.year) && data.year >= 2000 && data.year <= 9999
          ? data.year
          : new Date().getFullYear(),
        memories: normalizeMemories(data.memories),
      };
    } catch (error) {
      console.error('Could not open gift link.', error);
      alert('This gift link is invalid or could not be opened.');
      return null;
    }
  }

  async function encodeGift(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    const plain = bytesToBase64Url(bytes);
    const compressedBytes = await compressBytes(bytes);
    if (compressedBytes) {
      const compressed = `z1.${bytesToBase64Url(compressedBytes)}`;
      if (compressed.length < plain.length) return compressed;
    }
    return plain;
  }

  function formatSize(chars) {
    if (chars < 1024) return `${chars.toLocaleString()} chars`;
    if (chars < 1024 * 1024) return `${(chars / 1024).toFixed(1)} KB`;
    return `${(chars / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function readAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error('Could not read image.'));
      reader.readAsDataURL(file);
    });
  }

  async function optimizeStaticPhoto(dataUrl, mimeType) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, PHOTO_MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const targetType = mimeType === 'image/png' ? 'image/webp' : mimeType;
        const compressed = canvas.toDataURL(targetType, 0.82);
        const fallback = targetType !== 'image/jpeg' ? canvas.toDataURL('image/jpeg', 0.82) : compressed;
        const best = compressed.length <= fallback.length ? compressed : fallback;
        resolve(best.length < dataUrl.length ? best : dataUrl);
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  async function readMediaFile(file) {
    const dataUrl = await readAsDataUrl(file);
    // Keep animated GIFs untouched so animation frames are preserved
    if (file.type === 'image/gif' || file.size <= PHOTO_OPTIMIZE_THRESHOLD) {
      return dataUrl;
    }
    return optimizeStaticPhoto(dataUrl, file.type);
  }

  function clearSelectedMedia() {
    if (selectedMediaUrl) {
      URL.revokeObjectURL(selectedMediaUrl);
      selectedMediaUrl = null;
    }
    selectedMedia = null;
    selectedRemoteMedia = null;
    mediaInput.value = '';
    mediaPreviewImg.removeAttribute('src');
    mediaPreviewName.textContent = '';
    mediaPreview.hidden = true;
    attachBtn.textContent = '＋ Photo';
    gifBtn.textContent = 'GIF';
    gifBtn.classList.remove('has-gif');
  }

  function attachRemoteMedia(url, label) {
    clearSelectedMedia();
    selectedRemoteMedia = url;
    mediaPreviewImg.src = url;
    mediaPreviewName.textContent = label || 'Selected GIF';
    mediaPreview.hidden = false;
    gifBtn.textContent = 'GIF ✓';
    gifBtn.classList.add('has-gif');
    closeGifModal();
    input.focus();
  }

  function updateCharCount() {
    const len = input.value.length;
    charCount.textContent = `${len}/${MAX_CAPTION_LEN}`;
    charCount.classList.toggle('near-limit', len >= MAX_CAPTION_LEN - 20);
  }

  function getFilteredEntries() {
    return memories
      .map((memory, index) => ({ memory, index }))
      .filter(({ memory }) => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'best') return memory.best;
        return memory.category === activeFilter;
      });
  }

  function renderControls() {
    const total = memories.length;
    jarControls.hidden = total === 0;

    // Jar glow level scales smoothly with number of memories
    const pct = total === 0 ? 0 : Math.min(100, Math.round((total / FULL_GLOW_COUNT) * 100));
    const glowAlpha = (0.1 + (pct / 100) * 0.28).toFixed(3);
    jarShell.style.setProperty('--jar-glow', glowAlpha);
    jarCount.textContent = `${total} ${total === 1 ? 'memory' : 'memories'}`;
    glowMeterFill.style.width = `${pct}%`;
    jarGlowLabel.textContent = pct === 100 ? 'Glowing full ✦' : `${pct}% glow`;

    // Category filter pills
    const bestCount = memories.filter(m => m.best).length;
    const pills = [
      { key: 'all', label: 'All', count: total },
      ...(bestCount > 0 ? [{ key: 'best', label: '★ Best', count: bestCount }] : []),
      ...Object.entries(CATS).map(([key, cat]) => ({
        key,
        label: `${cat.emoji} ${cat.label}`,
        count: memories.filter(m => m.category === key).length,
      })).filter(item => item.count > 0 || activeFilter === item.key),
    ];

    // If current filter disappeared (e.g. unmarked last best memory), reset to 'all'
    if (activeFilter !== 'all' && !pills.some(p => p.key === activeFilter)) {
      activeFilter = 'all';
    }

    filterBar.replaceChildren();
    pills.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.className = `filter-pill${activeFilter === item.key ? ' active' : ''}`;
      btn.setAttribute('aria-selected', String(activeFilter === item.key));
      btn.dataset.filter = item.key;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = item.label;
      const countSpan = document.createElement('span');
      countSpan.className = 'filter-count';
      countSpan.textContent = String(item.count);

      btn.append(labelSpan, countSpan);
      filterBar.appendChild(btn);
    });
  }

  function render() {
    renderControls();
    jar.querySelectorAll('.memory-card').forEach(card => card.remove());

    const entries = getFilteredEntries();
    const isEmpty = entries.length === 0;
    jar.classList.toggle('is-empty', isEmpty);
    emptyHint.hidden = !isEmpty;

    if (isEmpty) {
      if (memories.length === 0) {
        emptyTitle.textContent = 'Your jar is waiting for its first memory ✨';
        emptySub.textContent = giftMode
          ? 'No memories were packed in this gift yet.'
          : 'Add a note or a photo above to light it up.';
      } else {
        const label = activeFilter === 'best' ? 'Best' : (CATS[activeFilter]?.label || 'matching');
        emptyTitle.textContent = `No ${label} memories yet`;
        emptySub.textContent = 'Try choosing another filter or add a new memory.';
      }
      return;
    }

    entries.forEach(({ memory, index }) => {
      const category = CATS[memory.category] || CATS.moment;
      const card = document.createElement('article');
      card.className = `memory-card${memory.best ? ' best' : ''}`;
      card.style.setProperty('--cat-color', category.color);

      // Non-overlapping top bar: Best badge left, actions right
      if (memory.best || !giftMode) {
        const topBar = document.createElement('div');
        topBar.className = 'card-top-bar';

        const badgeSlot = document.createElement('div');
        badgeSlot.className = 'card-badge-slot';
        if (memory.best) {
          const bestMark = document.createElement('span');
          bestMark.className = 'best-mark';
          bestMark.textContent = '★ Best';
          badgeSlot.appendChild(bestMark);
        }
        topBar.appendChild(badgeSlot);

        if (!giftMode) {
          const actions = document.createElement('div');
          actions.className = 'card-actions';

          const starButton = document.createElement('button');
          starButton.className = `card-action${memory.best ? ' is-best' : ''}`;
          starButton.type = 'button';
          starButton.dataset.action = 'star';
          starButton.dataset.index = index;
          starButton.setAttribute('aria-label', memory.best ? 'Unmark best memory' : 'Mark as best memory');
          starButton.title = memory.best ? 'Unmark best memory' : 'Mark as best memory';
          starButton.textContent = memory.best ? '★' : '☆';

          const deleteButton = document.createElement('button');
          deleteButton.className = 'card-action delete';
          deleteButton.type = 'button';
          deleteButton.dataset.action = 'delete';
          deleteButton.dataset.index = index;
          deleteButton.setAttribute('aria-label', 'Remove memory');
          deleteButton.title = 'Remove memory';
          deleteButton.textContent = '×';

          actions.append(starButton, deleteButton);
          topBar.appendChild(actions);
        }

        card.appendChild(topBar);
      }

      const openButton = document.createElement('button');
      openButton.className = 'memory-open';
      openButton.type = 'button';
      openButton.dataset.index = index;
      openButton.setAttribute('aria-label', `Open ${memory.text || category.label + ' memory'}`);

      const photo = document.createElement('span');
      photo.className = `memory-photo${memory.media ? ' has-image' : ''}`;
      if (memory.media) {
        const image = document.createElement('img');
        image.src = memory.media;
        image.alt = memory.text || `${category.label} memory`;
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        photo.appendChild(image);
      } else {
        photo.textContent = category.emoji;
      }

      const body = document.createElement('span');
      body.className = 'memory-body';

      const caption = document.createElement('span');
      caption.className = 'memory-caption';
      caption.textContent = memory.text || 'A moment to remember';

      const meta = document.createElement('span');
      meta.className = 'memory-meta';
      const categoryLabel = document.createElement('span');
      categoryLabel.className = 'memory-cat';
      categoryLabel.textContent = `${category.emoji} ${category.label}`;
      const dateLabel = document.createElement('span');
      dateLabel.textContent = formatDate(memory.ts);
      meta.append(categoryLabel, dateLabel);

      body.append(caption, meta);
      openButton.append(photo, body);
      card.appendChild(openButton);

      jar.appendChild(card);
    });
  }

  function markBest(index) {
    if (giftMode || !memories[index]) return;
    const previous = memories.map(memory => memory.best);
    const wasBest = memories[index].best;
    memories.forEach(memory => { memory.best = false; });
    memories[index].best = !wasBest;
    if (!saveMemories()) {
      memories.forEach((memory, i) => { memory.best = previous[i]; });
      return;
    }
    render();
    if (openIndex === index) {
      modalStar.textContent = memories[index].best ? '★ Best memory' : '☆ Mark as best';
    }
    showToast(memories[index].best ? 'Marked as your best memory ★' : 'Removed best memory star');
  }

  function deleteMemory(index) {
    if (giftMode || !memories[index] || !confirm('Remove this memory?')) return;
    const [removed] = memories.splice(index, 1);
    if (!saveMemories()) {
      memories.splice(index, 0, removed);
      return;
    }
    if (openIndex === index) closeModal();
    else if (openIndex > index) openIndex--;
    render();
    showToast('Memory removed from the jar');
  }

  function openMemory(index) {
    const memory = memories[index];
    if (!memory) return;
    const category = CATS[memory.category] || CATS.moment;
    openIndex = index;
    modalCard.style.setProperty('--cat-color', category.color);
    modalEmoji.textContent = category.emoji;
    modalMedia.referrerPolicy = 'no-referrer';
    modalMedia.src = memory.media || '';
    modalMedia.hidden = !memory.media;
    modalMedia.alt = memory.media ? (memory.text || `${category.label} memory`) : '';
    modalText.textContent = memory.text;
    modalText.hidden = !memory.text;
    modalMeta.textContent = `${category.emoji} ${category.label} · ${formatDate(memory.ts)}`;
    modalStar.textContent = memory.best ? '★ Best memory' : '☆ Mark as best';
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    openIndex = -1;
  }

  filterBar.addEventListener('click', event => {
    const pill = event.target.closest('.filter-pill');
    if (!pill) return;
    activeFilter = pill.dataset.filter;
    render();
  });

  surpriseBtn.addEventListener('click', () => {
    const pool = getFilteredEntries();
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openMemory(pick.index);
  });

  jar.addEventListener('click', event => {
    const action = event.target.closest('[data-action]');
    if (action) {
      const index = Number(action.dataset.index);
      if (action.dataset.action === 'star') markBest(index);
      if (action.dataset.action === 'delete') deleteMemory(index);
      return;
    }
    const openButton = event.target.closest('.memory-open');
    if (openButton) openMemory(Number(openButton.dataset.index));
  });

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal();
  });
  modalStar.addEventListener('click', () => markBest(openIndex));
  modalDel.addEventListener('click', () => deleteMemory(openIndex));

  async function addMemory() {
    if (giftMode) return;
    const text = input.value.trim();
    if (!text && !selectedMedia && !selectedRemoteMedia) {
      showToast('Write a caption, upload a photo, or attach a GIF first.', true);
      input.focus();
      return;
    }

    let media = selectedRemoteMedia || '';
    try {
      if (selectedMedia) media = await readMediaFile(selectedMedia);
    } catch (error) {
      console.error('Could not read selected memory image.', error);
      showToast('Could not read that image. Try another file.', true);
      return;
    }

    const category = categorySelect.value;
    memories.push({
      text,
      category,
      ts: Date.now(),
      best: false,
      ...(media ? { media } : {}),
    });
    if (!saveMemories()) {
      memories.pop();
      return;
    }

    // Ensure the newly added memory is immediately visible
    if (activeFilter !== 'all' && activeFilter !== category) {
      activeFilter = 'all';
    }

    clearSelectedMedia();
    input.value = '';
    updateCharCount();
    render();
    input.focus();
    showToast('Added a glowing memory to your jar ✨');
  }

  attachBtn.addEventListener('click', () => mediaInput.click());
  mediaInput.addEventListener('change', () => {
    const file = mediaInput.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      showToast('Choose a JPEG, PNG, WebP, or GIF image.', true);
      mediaInput.value = '';
      return;
    }
    clearSelectedMedia();
    selectedMedia = file;
    selectedMediaUrl = URL.createObjectURL(file);
    mediaPreviewImg.src = selectedMediaUrl;
    mediaPreviewName.textContent = file.name;
    mediaPreview.hidden = false;
    attachBtn.textContent = 'Change photo';
  });
  mediaClearBtn.addEventListener('click', clearSelectedMedia);
  mediaPreviewImg.addEventListener('error', () => {
    if (selectedRemoteMedia) {
      showToast('Could not load that GIF link. Try a direct image URL.', true);
    }
  });
  addBtn.addEventListener('click', addMemory);
  input.addEventListener('input', updateCharCount);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') addMemory();
  });

  // GIF Browser Modal
  function getGiphyKey() {
    try {
      return (localStorage.getItem(GIPHY_KEY_STORAGE) || '').trim();
    } catch {
      return '';
    }
  }

  function setGifTab(tab) {
    const isSearch = tab === 'search';
    gifTabUrl.classList.toggle('active', !isSearch);
    gifTabUrl.setAttribute('aria-selected', String(!isSearch));
    gifTabSearch.classList.toggle('active', isSearch);
    gifTabSearch.setAttribute('aria-selected', String(isSearch));
    gifPanelUrl.hidden = isSearch;
    gifPanelSearch.hidden = !isSearch;
    if (isSearch) updateGiphyPanelState();
  }

  function updateGiphyPanelState() {
    const key = getGiphyKey();
    gifKeySetup.hidden = Boolean(key);
    gifSearchUi.hidden = !key;
    if (key && !giphyLoaded) {
      fetchGiphyGifs('');
    }
  }

  function openGifModal() {
    if (giftMode) return;
    gifModal.classList.add('show');
    gifModal.setAttribute('aria-hidden', 'false');
    if (getGiphyKey()) {
      setGifTab('search');
      gifSearchInput.focus();
    } else {
      setGifTab('url');
      gifUrlInput.focus();
    }
  }

  function closeGifModal() {
    gifModal.classList.remove('show');
    gifModal.setAttribute('aria-hidden', 'true');
  }

  function updateGifUrlPreview() {
    const value = gifUrlInput.value.trim();
    if (!value) {
      gifUrlPreview.hidden = true;
      gifUrlPreviewImg.removeAttribute('src');
      gifUrlStatus.textContent = '';
      gifUrlStatus.classList.remove('error');
      return;
    }
    if (!isSafeRemoteUrl(value)) {
      gifUrlPreview.hidden = false;
      gifUrlPreviewImg.hidden = true;
      gifUrlStatus.textContent = 'Enter a valid https:// image or GIF URL.';
      gifUrlStatus.classList.add('error');
      return;
    }
    gifUrlPreview.hidden = false;
    gifUrlPreviewImg.hidden = false;
    gifUrlStatus.classList.remove('error');
    gifUrlStatus.textContent = 'Loading preview…';
    gifUrlPreviewImg.src = value;
  }

  gifUrlPreviewImg.addEventListener('load', () => {
    gifUrlStatus.classList.remove('error');
    gifUrlStatus.textContent = 'Ready to attach!';
  });
  gifUrlPreviewImg.addEventListener('error', () => {
    if (!gifUrlInput.value.trim()) return;
    gifUrlPreviewImg.hidden = true;
    gifUrlStatus.classList.add('error');
    gifUrlStatus.textContent = 'Could not load image. Make sure this is a direct GIF/image URL.';
  });

  function useGifUrl() {
    const value = gifUrlInput.value.trim();
    if (!isSafeRemoteUrl(value)) {
      showToast('Paste a valid https:// GIF or image URL.', true);
      gifUrlInput.focus();
      return;
    }
    const label = (() => {
      try {
        const last = new URL(value).pathname.split('/').filter(Boolean).pop() || 'GIF link';
        return last.slice(0, 48);
      } catch {
        return 'GIF link';
      }
    })();
    gifUrlInput.value = '';
    gifUrlPreview.hidden = true;
    gifUrlPreviewImg.removeAttribute('src');
    gifUrlStatus.textContent = '';
    attachRemoteMedia(value, label);
    showToast('GIF attached to your memory');
  }

  async function fetchGiphyGifs(query) {
    const key = getGiphyKey();
    if (!key) return;
    giphyLoaded = true;
    const trimmed = query.trim();
    const endpoint = trimmed
      ? `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(key)}&q=${encodeURIComponent(trimmed)}&limit=18&rating=g`
      : `https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(key)}&limit=18&rating=g`;

    gifSearchStatus.classList.remove('error');
    gifSearchStatus.textContent = trimmed ? `Searching “${trimmed}”…` : 'Loading trending GIFs…';
    gifGrid.replaceChildren();

    try {
      const response = await fetch(endpoint);
      if (response.status === 401 || response.status === 403) {
        throw new Error('Invalid or rejected GIPHY API key.');
      }
      if (!response.ok) {
        throw new Error(`GIPHY returned status ${response.status}.`);
      }
      const payload = await response.json();
      const items = Array.isArray(payload.data) ? payload.data : [];
      gifSearchStatus.textContent = trimmed
        ? `${items.length} results for “${trimmed}”`
        : 'Trending GIFs';

      if (!items.length) {
        const empty = document.createElement('p');
        empty.className = 'gif-empty';
        empty.textContent = 'No GIFs found. Try another search term.';
        gifGrid.appendChild(empty);
        return;
      }

      items.forEach(item => {
        const images = item.images || {};
        const thumbUrl = images.fixed_width_small?.url
          || images.fixed_height_small?.url
          || images.downsized?.url
          || images.original?.url;
        const fullUrl = images.fixed_height?.url
          || images.downsized_medium?.url
          || images.downsized?.url
          || images.original?.url;
        if (!isSafeRemoteUrl(thumbUrl) || !isSafeRemoteUrl(fullUrl)) return;

        const title = (typeof item.title === 'string' && item.title.trim()) || 'GIF';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gif-item';
        btn.setAttribute('role', 'listitem');
        btn.setAttribute('aria-label', `Attach GIF: ${title}`);
        btn.title = title;

        const img = document.createElement('img');
        img.src = thumbUrl;
        img.alt = title;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        btn.appendChild(img);

        btn.addEventListener('click', () => {
          attachRemoteMedia(fullUrl, title);
          showToast('GIF attached to your memory');
        });

        gifGrid.appendChild(btn);
      });
    } catch (error) {
      console.error('Could not load GIFs from GIPHY.', error);
      gifSearchStatus.classList.add('error');
      gifSearchStatus.textContent = error.message || 'Could not load GIFs right now.';
      const empty = document.createElement('p');
      empty.className = 'gif-empty';
      empty.textContent = 'Check your API key or network connection and try again.';
      gifGrid.appendChild(empty);
    }
  }

  gifBtn.addEventListener('click', openGifModal);
  gifModalClose.addEventListener('click', closeGifModal);
  gifModal.addEventListener('click', event => {
    if (event.target === gifModal) closeGifModal();
  });
  gifTabUrl.addEventListener('click', () => setGifTab('url'));
  gifTabSearch.addEventListener('click', () => setGifTab('search'));
  gifUrlInput.addEventListener('input', () => {
    clearTimeout(urlPreviewTimer);
    urlPreviewTimer = setTimeout(updateGifUrlPreview, 250);
  });
  gifUrlInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      useGifUrl();
    }
  });
  gifUrlUseBtn.addEventListener('click', useGifUrl);
  gifKeySaveBtn.addEventListener('click', () => {
    const key = gifKeyInput.value.trim();
    if (!key) {
      showToast('Paste a GIPHY API key first.', true);
      gifKeyInput.focus();
      return;
    }
    try {
      localStorage.setItem(GIPHY_KEY_STORAGE, key);
      gifKeyInput.value = '';
      giphyLoaded = false;
      updateGiphyPanelState();
      showToast('GIPHY API key saved locally');
    } catch (error) {
      console.error('Could not save GIPHY key.', error);
      showToast('Could not save API key in this browser.', true);
    }
  });
  gifKeyInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      gifKeySaveBtn.click();
    }
  });
  gifKeyClearBtn.addEventListener('click', () => {
    try {
      localStorage.removeItem(GIPHY_KEY_STORAGE);
    } catch { /* ignore */ }
    giphyLoaded = false;
    gifGrid.replaceChildren();
    gifSearchInput.value = '';
    updateGiphyPanelState();
  });
  gifSearchBtn.addEventListener('click', () => fetchGiphyGifs(gifSearchInput.value));
  gifSearchInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      fetchGiphyGifs(gifSearchInput.value);
    }
  });
  gifTrendingBtn.addEventListener('click', () => {
    gifSearchInput.value = '';
    fetchGiphyGifs('');
  });

  async function applyGiftMode() {
    giftData = await readGiftFromUrl();
    giftMode = Boolean(giftData);

    const storedOwner = localStorage.getItem(OWNER_KEY) || 'you';
    ownerName.textContent = storedOwner;
    if (giftData) {
      memories = giftData.memories;
      document.body.classList.add('gift-mode');
      ownerName.textContent = giftData.recipient;
      ownerName.removeAttribute('role');
      ownerName.removeAttribute('tabindex');
      ownerName.removeAttribute('title');
      $('recipientActions').hidden = false;
      modalStar.hidden = true;
      modalDel.hidden = true;
      if (!memories.length) {
        $('playBtn').disabled = true;
        $('playBtn').textContent = 'No memories to play';
      }
    } else {
      document.body.classList.remove('gift-mode');
      ownerName.setAttribute('role', 'button');
      ownerName.setAttribute('tabindex', '0');
      ownerName.setAttribute('title', 'Choose the gift recipient');
      $('recipientActions').hidden = true;
      modalStar.hidden = false;
      modalDel.hidden = false;
      memories = loadMemories();
    }
    render();
  }

  function editRecipient() {
    if (giftMode) return;
    const name = prompt('Who is this gift for?', ownerName.textContent === 'you' ? '' : ownerName.textContent);
    if (name && name.trim()) {
      try {
        localStorage.setItem(OWNER_KEY, name.trim());
        ownerName.textContent = name.trim();
        showToast(`Gift recipient set to ${name.trim()}`);
      } catch (error) {
        console.error('Could not save recipient name.', error);
        showToast('Could not save that name in this browser.', true);
      }
    }
  }
  ownerName.addEventListener('click', editRecipient);
  ownerName.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      editRecipient();
    }
  });

  $('exportBtn').addEventListener('click', () => {
    if (!memories.length) {
      showToast('Add a memory before exporting.', true);
      return;
    }
    const blob = new Blob([JSON.stringify(memories, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jar-of-light-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported jar backup JSON');
  });

  const importFile = $('importFile');
  $('importBtn').addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data)) throw new Error('Expected an array of memories.');
      const imported = normalizeMemories(data);
      memories = memories.concat(imported);
      if (saveMemories()) {
        render();
        showToast(`Imported ${imported.length} ${imported.length === 1 ? 'memory' : 'memories'}`);
      } else {
        memories.splice(-imported.length, imported.length);
      }
    } catch (error) {
      console.error('Could not import memories.', error);
      showToast("Couldn't read that backup file.", true);
    }
    importFile.value = '';
  });

  $('clearBtn').addEventListener('click', () => {
    if (!memories.length || !confirm('Empty the jar? This cannot be undone.')) return;
    const previous = memories;
    memories = [];
    if (!saveMemories()) {
      memories = previous;
      return;
    }
    activeFilter = 'all';
    render();
    showToast('Jar emptied');
  });

  function isLocalHost(hostname) {
    return hostname === 'localhost'
      || hostname === '127.0.0.1'
      || hostname === '[::1]'
      || hostname.endsWith('.local');
  }

  function getSavedBaseUrl() {
    try {
      return (localStorage.getItem(BASE_URL_KEY) || '').trim();
    } catch {
      return '';
    }
  }

  function getCurrentPageBaseUrl() {
    if (window.location.protocol !== 'https:' && window.location.protocol !== 'http:') {
      return '';
    }
    const clean = new URL(window.location.href);
    clean.hash = '';
    clean.search = '';
    return clean.href;
  }

  function githubRepoToPagesUrl(raw) {
    if (typeof raw !== 'string') return '';
    try {
      const parsed = new URL(raw.trim());
      if (parsed.hostname.toLowerCase() !== 'github.com') return '';
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length < 2) return '';
      const user = parts[0].toLowerCase();
      const repo = parts[1].replace(/\.git$/i, '');
      if (!repo) return '';
      return `https://${user}.github.io/${repo}/`;
    } catch {
      return '';
    }
  }

  function buildGiftUrl(baseStr, hashValue) {
    if (!baseStr) return null;
    try {
      const normalized = githubRepoToPagesUrl(baseStr) || baseStr;
      const parsed = new URL(normalized);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
      parsed.hash = hashValue;
      return parsed;
    } catch {
      return null;
    }
  }

  function updateGiftLinkView() {
    if (!currentGiftPayload || !currentGiftEncoded) return;
    const rawBase = giftBaseUrl.value.trim();
    const memoryCount = currentGiftPayload.memories.length;
    giftLinkItems.textContent = `${memoryCount} ${memoryCount === 1 ? 'memory' : 'memories'}`;

    const hashValue = `gift=${currentGiftEncoded}`;
    const validUrl = buildGiftUrl(rawBase, hashValue);
    const charLength = validUrl ? validUrl.href.length : (`#${hashValue}`).length;
    const veryLong = charLength > LONG_URL_WARN_LENGTH;

    giftLinkOutput.value = validUrl ? validUrl.href : '';
    giftLinkCount.textContent = `Size: ${formatSize(charLength)} (${charLength.toLocaleString()} chars)`;
    giftLinkCount.classList.toggle('over-limit', false);

    giftLinkStatus.classList.remove('warn', 'error');
    if (!validUrl) {
      giftLinkStatus.classList.add('warn');
      giftLinkStatus.textContent = rawBase
        ? 'Enter a valid https:// website URL above (for example, your GitHub Pages link).'
        : 'Phones cannot open local file:// links. Paste your hosted website URL above (e.g. GitHub Pages) to generate a phone-ready link.';
    } else if (validUrl.protocol === 'http:' && isLocalHost(validUrl.hostname)) {
      giftLinkStatus.classList.add('warn');
      giftLinkStatus.textContent = 'This link points to localhost — it works on this computer, not on phones. Paste your hosted https:// URL above for phones.';
    } else if (veryLong) {
      giftLinkStatus.classList.add('warn');
      giftLinkStatus.textContent = '✅ Link generated! Heads up: very long links may be shortened by some chat apps — if it fails to send, use a linked GIF or smaller photo.';
    } else if (validUrl.protocol === 'http:') {
      giftLinkStatus.classList.add('warn');
      giftLinkStatus.textContent = 'Link generated (http://). Use https:// (like GitHub Pages) for best compatibility on phones.';
    } else {
      giftLinkStatus.textContent = '✅ Ready to share! This link can be opened on any phone or computer.';
    }

    const canUse = Boolean(validUrl);
    currentGiftUrl = canUse ? validUrl.href : '';
    giftCopyBtn.disabled = !canUse;
    giftCopyBtn.textContent = 'Copy link';
    giftOpenBtn.classList.toggle('is-disabled', !canUse);
    if (canUse) {
      giftOpenBtn.href = currentGiftUrl;
      giftOpenBtn.removeAttribute('aria-disabled');
    } else {
      giftOpenBtn.removeAttribute('href');
      giftOpenBtn.setAttribute('aria-disabled', 'true');
    }
    giftShareBtn.hidden = !canUse || !navigator.share;
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch { /* fallback below */ }
    }
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    temp.remove();
    return ok;
  }

  async function openGiftLinkModal() {
    if (!memories.length) {
      showToast('Add at least one memory first.', true);
      return;
    }

    const now = new Date();
    currentGiftPayload = {
      version: 1,
      recipient: ownerName.textContent.trim() || 'you',
      year: now.getFullYear() + (now.getMonth() === 0 ? 0 : 1),
      memories,
    };
    currentGiftEncoded = '';

    const pageBase = getCurrentPageBaseUrl();
    const isHostedHttps = pageBase.startsWith('https://');
    giftBaseWrap.hidden = false;
    if (isHostedHttps) {
      giftBaseUrl.value = pageBase;
    } else {
      giftBaseUrl.value = getSavedBaseUrl() || pageBase;
    }

    giftLinkStatus.classList.remove('warn', 'error');
    giftLinkStatus.textContent = 'Generating compressed gift link…';
    giftLinkOutput.value = '';
    giftCopyBtn.disabled = true;
    giftOpenBtn.classList.add('is-disabled');
    giftLinkModal.classList.add('show');
    giftLinkModal.setAttribute('aria-hidden', 'false');

    try {
      currentGiftEncoded = await encodeGift(currentGiftPayload);
      updateGiftLinkView();
    } catch (error) {
      console.error('Could not encode gift link.', error);
      giftLinkStatus.classList.add('error');
      giftLinkStatus.textContent = 'Could not create the gift link. Try removing some media and retry.';
      return;
    }

    if (currentGiftUrl) {
      giftLinkOutput.focus();
      giftLinkOutput.select();
    } else {
      giftBaseUrl.focus();
    }
  }

  function closeGiftLinkModal() {
    giftLinkModal.classList.remove('show');
    giftLinkModal.setAttribute('aria-hidden', 'true');
  }

  $('shareLink').addEventListener('click', openGiftLinkModal);
  giftLinkClose.addEventListener('click', closeGiftLinkModal);
  giftLinkModal.addEventListener('click', event => {
    if (event.target === giftLinkModal) closeGiftLinkModal();
  });
  giftBaseUrl.addEventListener('input', () => {
    let val = giftBaseUrl.value.trim();
    const pagesUrl = githubRepoToPagesUrl(val);
    if (pagesUrl) {
      val = pagesUrl;
      giftBaseUrl.value = pagesUrl;
      showToast('Converted to GitHub Pages URL — enable Pages in repo Settings.');
    }
    try {
      const parsed = new URL(val);
      if (parsed.protocol === 'https:' || (parsed.protocol === 'http:' && !isLocalHost(parsed.hostname))) {
        localStorage.setItem(BASE_URL_KEY, val);
      }
    } catch { /* wait until valid URL is entered */ }
    updateGiftLinkView();
  });
  giftLinkOutput.addEventListener('click', () => giftLinkOutput.select());
  giftCopyBtn.addEventListener('click', async () => {
    if (!currentGiftUrl) return;
    const copied = await copyText(currentGiftUrl);
    if (copied) {
      giftCopyBtn.textContent = 'Copied ✓';
      showToast('Gift link copied! Send it to your phone.');
      setTimeout(() => { giftCopyBtn.textContent = 'Copy link'; }, 2000);
    } else {
      giftLinkOutput.focus();
      giftLinkOutput.select();
      showToast('Link selected — press Ctrl+C (or long-press) to copy.', true);
    }
  });
  giftShareBtn.addEventListener('click', async () => {
    if (!currentGiftUrl || !navigator.share || !currentGiftPayload) return;
    try {
      await navigator.share({
        title: `A New Year gift for ${currentGiftPayload.recipient}`,
        text: 'Open your Jar of Light gift.',
        url: currentGiftUrl,
      });
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Could not share gift link.', error);
        showToast('Could not open share dialog. Use Copy link instead.', true);
      }
    }
  });

  function renderSlide() {
    const memory = memories[slideIndex];
    const category = CATS[memory.category] || CATS.moment;
    slideCard.style.setProperty('--cat-color', category.color);
    slideProgressFill.style.width = `${((slideIndex + 1) / memories.length) * 100}%`;
    slideMedia.replaceChildren();
    if (memory.media) {
      const image = document.createElement('img');
      image.src = memory.media;
      image.alt = memory.text || `${category.label} memory`;
      image.referrerPolicy = 'no-referrer';
      slideMedia.appendChild(image);
    } else {
      slideMedia.textContent = category.emoji;
    }
    slideCaption.textContent = memory.text || 'A moment to remember';
    slideCounter.textContent = `${slideIndex + 1} of ${memories.length}`;
    slidePrev.disabled = slideIndex === 0;
    slideNext.textContent = slideIndex === memories.length - 1 ? 'Finish ✨' : 'Next →';
  }

  function startSlideshow() {
    if (!memories.length) {
      showToast('Add a memory first to preview the slideshow.', true);
      return;
    }
    slideIndex = 0;
    renderSlide();
    slideshow.classList.add('show');
    slideshow.setAttribute('aria-hidden', 'false');
  }

  function closeSlideshow() {
    slideshow.classList.remove('show');
    slideshow.setAttribute('aria-hidden', 'true');
  }

  $('playBtn').addEventListener('click', startSlideshow);
  $('previewBtn').addEventListener('click', startSlideshow);
  $('slideClose').addEventListener('click', closeSlideshow);
  slidePrev.addEventListener('click', () => {
    if (slideIndex > 0) {
      slideIndex--;
      renderSlide();
    }
  });
  slideNext.addEventListener('click', () => {
    if (slideIndex < memories.length - 1) {
      slideIndex++;
      renderSlide();
    } else {
      closeSlideshow();
      showNewYear();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeModal();
      closeGifModal();
      closeGiftLinkModal();
      closeSlideshow();
      nyBanner.classList.remove('show');
      nyBanner.setAttribute('aria-hidden', 'true');
      return;
    }
    if (slideshow.classList.contains('show')) {
      if (event.key === 'ArrowRight') slideNext.click();
      if (event.key === 'ArrowLeft' && slideIndex > 0) slidePrev.click();
    }
  });

  function bestMemory() {
    return memories.find(memory => memory.best)
      || memories.find(memory => memory.category === 'win')
      || memories[0]
      || null;
  }

  function showNewYear() {
    const best = bestMemory();
    const recipient = giftMode ? giftData.recipient : (localStorage.getItem(OWNER_KEY) || 'friend');
    const now = new Date();
    const year = giftMode
      ? giftData.year
      : now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
    nyInner.replaceChildren();

    const heading = document.createElement('h2');
    heading.textContent = `Happy New Year, ${recipient}! 🎆`;
    nyInner.appendChild(heading);

    if (best) {
      const category = CATS[best.category] || CATS.moment;
      const wish = document.createElement('p');
      wish.className = 'ny-wish';
      wish.textContent = `May ${year} bring you more moments worth keeping.`;
      nyInner.appendChild(wish);

      if (best.media) {
        const image = document.createElement('img');
        image.className = 'ny-memory-image';
        image.src = best.media;
        image.alt = best.text || `${category.label} memory`;
        image.referrerPolicy = 'no-referrer';
        nyInner.appendChild(image);
      }

      const quote = document.createElement('p');
      quote.className = 'ny-best';
      quote.textContent = best.text
        ? `${category.emoji} “${best.text}”`
        : `${category.emoji} A favorite ${category.label.toLowerCase()} memory`;
      nyInner.appendChild(quote);
    } else {
      const wish = document.createElement('p');
      wish.className = 'ny-wish';
      wish.textContent = 'Your jar is ready for a year of new memories.';
      nyInner.appendChild(wish);
    }

    const closeButton = document.createElement('button');
    closeButton.className = 'ghost ny-close';
    closeButton.type = 'button';
    closeButton.textContent = 'Back to the jar';
    closeButton.addEventListener('click', () => {
      nyBanner.classList.remove('show');
      nyBanner.setAttribute('aria-hidden', 'true');
    });
    nyInner.appendChild(closeButton);

    nyBanner.classList.add('show');
    nyBanner.setAttribute('aria-hidden', 'false');
    fireConfetti();
  }

  function buildCountdownUnit(value, label) {
    const unit = document.createElement('span');
    unit.className = 'cd-unit';
    const num = document.createElement('span');
    num.className = 'cd-num';
    num.textContent = String(value).padStart(2, '0');
    const lbl = document.createElement('span');
    lbl.className = 'cd-lbl';
    lbl.textContent = label;
    unit.append(num, lbl);
    return unit;
  }

  function updateCountdown() {
    const now = new Date();
    countdown.replaceChildren();
    if (now.getMonth() === 0 && now.getDate() === 1) {
      const live = document.createElement('span');
      live.className = 'cd-live';
      live.textContent = "🎉 Happy New Year!";
      countdown.appendChild(live);
      return;
    }
    const targetYear = now.getFullYear() + 1;
    const target = new Date(targetYear, 0, 1, 0, 0, 0);
    const diff = target - now;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    const suffix = document.createElement('span');
    suffix.className = 'cd-suffix';
    suffix.textContent = `until ${targetYear}`;
    countdown.append(
      buildCountdownUnit(days, 'd'),
      buildCountdownUnit(hours, 'h'),
      buildCountdownUnit(minutes, 'm'),
      buildCountdownUnit(seconds, 's'),
      suffix,
    );
  }

  const confettiCanvas = $('confetti');
  const confettiContext = confettiCanvas.getContext('2d');
  let particles = [];
  let confettiActive = false;

  function resizeConfetti() {
    const dpr = window.devicePixelRatio || 1;
    confettiCanvas.width = window.innerWidth * dpr;
    confettiCanvas.height = window.innerHeight * dpr;
    confettiContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function fireConfetti() {
    const colors = ['#ffd27a', '#ffb347', '#ff7d8a', '#6fd3ff', '#88e08a', '#c79bff'];
    particles = Array.from({ length: 180 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.6,
      width: 5 + Math.random() * 7,
      height: 8 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 3,
      vy: 1.5 + Math.random() * 3.5,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    if (!confettiActive) {
      confettiActive = true;
      requestAnimationFrame(animateConfetti);
    }
  }

  function animateConfetti() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    confettiContext.clearRect(0, 0, width, height);
    let alive = false;
    particles.forEach(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.spin;
      if (particle.y < height + 40) alive = true;
      confettiContext.save();
      confettiContext.translate(particle.x, particle.y);
      confettiContext.rotate(particle.rotation);
      confettiContext.fillStyle = particle.color;
      confettiContext.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
      confettiContext.restore();
    });
    if (alive) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiActive = false;
      confettiContext.clearRect(0, 0, width, height);
    }
  }

  updateCharCount();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  window.addEventListener('resize', resizeConfetti);
  window.addEventListener('hashchange', applyGiftMode);
  resizeConfetti();
  applyGiftMode();
})();
