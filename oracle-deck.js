(() => {
  const CARD_COUNT = 48;
  const CARD_LIMIT = 25;
  const DAILY_RANDOM_LIMIT = 3;
  const STORAGE_PREFIX = 'millelys-random-draws-';
  const COMPONENT_BASE_URL = (() => {
    const source = document.currentScript?.src;
    try { return new URL('.', source || document.baseURI); }
    catch { return new URL('.', document.baseURI); }
  })();
  const DEFAULT_COPY = {
    gameLabel: 'Jeu de cartes découverte', toolbarLabel: 'Actions du paquet', present: 'Présenter les cartes', hide: 'Masquer les cartes', random: 'Tirer une carte au hasard',
    toolbarStats: '{{count}} cartes · {{used}}/{{limit}} tirages aléatoires aujourd’hui', shuffleAria: 'Mélanger le paquet en touchant ou cliquant dessus',
    deckHelp: 'touche-le pour le mélanger', selectHeading: 'Choisis une carte', selectIntro: 'Les faces apparaissent seulement après ton choix.', pickerAria: 'Choisir parmi les cartes présentées',
    chooseCardAria: 'Choisir une carte', workspaceTitle: 'Ton espace de tirage', workspaceAria: 'Espace où déplacer et disposer les cartes', cardAlt: 'Carte {{id}}', cardCount: '{{count}}/{{limit}} cartes révélées', zoomLabel: 'Zoom des cartes',
    emptyFirst: 'Les cartes que tu choisis apparaîtront ici.', emptySecond: 'Déplace-les librement pour créer ta propre disposition.',
    moveCardAria: 'Déplacer la carte révélée', restartLabel: 'Effacer le tableau', restartAria: 'Recommencer et vider le tableau', restartTitle: 'Recommencer',
    footnote: 'Un support de réflexion personnelle, à utiliser avec mesure. Il ne remplace pas un accompagnement professionnel.',
    dailyTitle: 'Une pause pour aujourd’hui', dailyText: 'Tu as effectué tes trois tirages aléatoires du jour. Accorde-toi un temps d’observation et reviens demain.',
    cardsTitle: 'Le tableau est complet', cardsText: 'Tu as atteint 25 cartes dans ce tableau. Prends le temps d’observer les associations avant de recommencer.',
    emptyTitle: 'Toutes les cartes sont posées', emptyText: 'Les 48 cartes ont été révélées. Recommence pour ouvrir un nouveau tableau.', closeNotice: 'J’ai compris'
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Lora:wght@400;500;600&display=swap');
    :host { display:block; color:#293a34; background:transparent; font-family:'Lora', Georgia, serif; }
    * { box-sizing:border-box; }
    .shell { position:relative; overflow:hidden; border:1px solid rgba(142,119,83,.23); border-radius:22px; background:rgba(255,253,249,.93); box-shadow:0 18px 55px rgba(64,49,29,.11); }
    .topline { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:clamp(18px,3vw,34px) clamp(16px,3vw,34px) 20px; border-bottom:1px solid rgba(119,101,73,.16); }
    .brand { min-width:0; }
    h1 { margin:0; color:#3f403d; font-family:'Cinzel', Georgia, serif; font-size:clamp(26px,4.3vw,38px); font-weight:500; letter-spacing:.015em; }
    .brand-subtitle { margin:7px 0 0; color:#b49b78; font:500 clamp(14px,2vw,17px)/1.5 'Cinzel', Georgia, serif; }
    .intro { max-width:610px; margin:10px 0 0; color:#70746f; font:14px/1.6 'Lora', Georgia, serif; }
    .picker-head h2,.workspace-heading h2,.notice h2 { font-family:'Cinzel', Georgia, serif; }
    .toolbar { display:flex; align-items:center; flex-wrap:wrap; gap:10px; padding:18px clamp(16px,3vw,34px); }
    button { font:inherit; }
    .action { min-height:46px; border:1px solid transparent; border-radius:12px; padding:0 18px; cursor:pointer; font:600 14px/1 'Lora',Georgia,serif; transition:transform .16s ease,box-shadow .16s ease,background .16s ease; }
    .action:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 7px 18px rgba(28,63,48,.16); }
    .action:focus-visible,.deck:focus-visible,.picker-card:focus-visible,.restart:focus-visible,.close:focus-visible { outline:3px solid #d4ae68; outline-offset:3px; }
    .action:disabled { cursor:not-allowed; opacity:.52; }
    .primary { color:#fffdf8; background:linear-gradient(135deg,#1e7b53 0%,#0bca7e 40%,#1c9b64 55%,#097540 100%); border-color:#c5a565; box-shadow:inset 0 0 0 1px rgba(255,255,255,.13); }
    .secondary { color:#315244; background:#fbf7ef; border-color:#b8a27c; }
    .toolbar-note { margin-left:auto; color:#888c85; font:12px/1.4 'Lora', Georgia, serif; }
    .deck-line { display:flex; align-items:center; justify-content:center; gap:22px; min-height:176px; padding:15px 20px 24px; }
    .deck { position:relative; width:82px; height:118px; padding:0; border:0; border-radius:10px; background:transparent; cursor:pointer; touch-action:manipulation; }
    .deck:before,.deck:after,.deck-face { position:absolute; inset:0; border-radius:10px; border:1px solid #c4a567; background:linear-gradient(135deg,#774b39,#b7794d 45%,#e1c27f 100%); box-shadow:0 7px 15px rgba(58,41,25,.2); }
    .deck:before { content:''; transform:translate(-7px,5px) rotate(-7deg); opacity:.7; }
    .deck:after { content:''; transform:translate(-3px,2px) rotate(-3deg); opacity:.85; }
    .deck-face { display:grid; place-items:center; color:#f6e6bd; }
    .deck-face:before { content:''; position:absolute; inset:7px; border:1px solid rgba(255,244,211,.58); border-radius:6px; }
    .deck-face:after { content:'✧'; font-size:28px; text-shadow:0 1px 5px rgba(58,34,20,.45); }
    .deck.shuffling .deck-face { animation:shuffle .62s ease-in-out; }
    @keyframes shuffle { 0%,100%{transform:translateX(0) rotate(0)} 24%{transform:translateX(-13px) rotate(-10deg)} 52%{transform:translateX(12px) rotate(9deg)} 78%{transform:translateX(-5px) rotate(-4deg)} }
    .deck-copy { max-width:205px; }
    .deck-copy strong { display:block; margin-bottom:5px; color:#b49b78; font:500 16px/1.4 'Cinzel', Georgia, serif; }
    .deck-copy span { display:block; color:#858982; font:12px/1.5 'Lora', Georgia, serif; }
    .picker { margin:0 clamp(14px,2.5vw,28px) 20px; padding:15px; border:1px solid rgba(166,140,96,.27); border-radius:16px; background:#f8f5ef; }
    .picker-head { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin:0 0 12px; }
    .picker-head h2 { margin:0; font-size:17px; font-weight:500; }
    .picker-head span { color:#858982; font:12px/1.5 'Lora', Georgia, serif; }
    .picker-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(47px,1fr)); gap:9px; max-height:195px; overflow:auto; padding:2px 3px 5px; overscroll-behavior:contain; }
    .picker-card { position:relative; aspect-ratio:269/379; min-width:0; border:1px solid #bea06a; border-radius:6px; padding:0; background:linear-gradient(140deg,#784a36 0%,#af7148 48%,#d8b66e 100%); box-shadow:0 2px 6px rgba(50,40,28,.16); cursor:pointer; transition:transform .16s ease,box-shadow .16s ease; }
    .picker-card:before { content:''; position:absolute; inset:4px; border:1px solid rgba(255,243,211,.66); border-radius:3px; }
    .picker-card:after { content:'✧'; position:absolute; inset:0; display:grid; place-items:center; color:#f6e8c7; font-size:16px; }
    .picker-card:hover { transform:translateY(-3px) rotate(-1deg); box-shadow:0 6px 12px rgba(50,40,28,.22); }
    .workspace-wrap { padding:0 clamp(14px,2.5vw,28px) 18px; }
    .workspace-heading { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:0 2px 9px; }
    .workspace-heading h2 { margin:0; font-size:17px; font-weight:500; }
    .counter { color:#6f766f; font:12px system-ui,sans-serif; }
    .zoom-controls { display:flex; align-items:center; gap:10px; margin:0 0 9px; color:#92958f; font:12px/1.4 'Lora', Georgia, serif; }
    .zoom-controls input { appearance:none; width:min(240px,42vw); height:20px; margin:0; background:transparent; cursor:pointer; }
    .zoom-controls input::-webkit-slider-runnable-track { height:8px; border:1px solid rgba(145,105,71,.35); border-radius:999px; background:linear-gradient(140deg,#784a36 0%,#af7148 48%,#d8b66e 100%); }
    .zoom-controls input::-webkit-slider-thumb { appearance:none; width:18px; height:18px; margin-top:-6px; border:2px solid #fff2d2; border-radius:50%; background:linear-gradient(140deg,#784a36 0%,#af7148 48%,#d8b66e 100%); box-shadow:0 1px 4px rgba(60,42,27,.3); }
    .zoom-controls input::-moz-range-track { height:8px; border:1px solid rgba(145,105,71,.35); border-radius:999px; background:linear-gradient(140deg,#784a36 0%,#af7148 48%,#d8b66e 100%); }
    .zoom-controls input::-moz-range-thumb { width:14px; height:14px; border:2px solid #fff2d2; border-radius:50%; background:linear-gradient(140deg,#784a36 0%,#af7148 48%,#d8b66e 100%); box-shadow:0 1px 4px rgba(60,42,27,.3); }
    .zoom-controls input:focus-visible { outline:2px solid #b99a68; outline-offset:4px; border-radius:999px; }
    .zoom-value { min-width:42px; color:#99948a; font-variant-numeric:tabular-nums; }
    .workspace { position:relative; min-height:530px; height:min(70vh,760px); overflow:hidden; border:1px solid rgba(143,121,87,.27); border-radius:16px; background:radial-gradient(ellipse at 20% 10%,rgba(249,246,239,.96),rgba(247,243,234,.91) 60%,rgba(235,226,209,.62)); box-shadow:inset 0 1px 5px rgba(80,64,37,.06); }
    .workspace:before { content:''; position:absolute; inset:0; pointer-events:none; opacity:.22; background:radial-gradient(ellipse at 80% 20%,rgba(204,176,122,.18),transparent 34%),radial-gradient(ellipse at 8% 90%,rgba(148,177,155,.14),transparent 32%); }
    .empty { position:absolute; inset:0; display:grid; place-items:center; padding:24px; text-align:center; color:#898d86; font:14px/1.6 'Lora', Georgia, serif; pointer-events:none; }
    .placed-card { position:absolute; width:clamp(81.4px,11vw,132px); aspect-ratio:269/379; padding:0; border:1px solid #d2c5ad; border-radius:7px; background:#fff; box-shadow:0 7px 20px rgba(53,44,30,.22); overflow:hidden; cursor:grab; touch-action:none; user-select:none; transform:scale(var(--card-zoom,1)); transform-origin:top left; transition:box-shadow .12s ease; }
    .placed-card:active { cursor:grabbing; box-shadow:0 11px 26px rgba(53,44,30,.32); }
    .placed-card img { display:block; width:100%; height:100%; object-fit:cover; pointer-events:none; }
    .restart-row { display:flex; justify-content:flex-end; align-items:center; gap:10px; min-height:56px; padding:5px 2px 0; }
    .restart-label { color:#777c74; font:12px system-ui,sans-serif; }
    .restart { display:grid; width:42px; height:42px; place-items:center; border:1px solid #b89b65; border-radius:50%; color:#42604f; background:linear-gradient(145deg,#fffdf7,#f0e8d9); cursor:pointer; box-shadow:0 3px 10px rgba(61,48,30,.09); }
    .restart svg { width:20px; height:20px; }
    .restart:hover { color:#176f4d; background:#fffaf0; }
    .footnote { margin:0; padding:2px 0 17px; text-align:center; color:#99968e; font:11px/1.5 'Lora', Georgia, serif; }
    .notice { position:fixed; z-index:20; inset:0; display:grid; place-items:center; padding:18px; background:rgba(34,43,37,.38); }
    .notice[hidden] { display:none; }
    .notice-card { position:relative; width:min(430px,100%); padding:27px 25px 23px; border:1px solid #c6a86d; border-radius:18px; background:#fffdf8; box-shadow:0 22px 65px rgba(28,32,26,.25); text-align:center; }
    .notice-icon { display:grid; width:42px; height:42px; place-items:center; margin:0 auto 12px; border:1px solid #d0b679; border-radius:50%; color:#987244; font-size:20px; }
    .notice h2 { margin:0 0 10px; color:#30453b; font-size:21px; font-weight:500; }
    .notice p { margin:0 auto 19px; max-width:350px; color:#777d75; font:14px/1.6 'Lora', Georgia, serif; }
    .close { min-height:42px; padding:0 20px; border:1px solid #bda46f; border-radius:10px; color:#fffdf8; background:#176f4d; cursor:pointer; font:600 13px system-ui,sans-serif; }
    @media (max-width:650px) {
      .shell { border-radius:17px; }
      .topline { align-items:flex-start; }
      .intro { max-width:320px; font-size:13px; }
      .toolbar { display:grid; grid-template-columns:1fr; }
      .action { width:100%; }
      .toolbar-note { margin:0; text-align:center; }
      .deck-line { min-height:145px; gap:18px; }
      .deck { width:68px; height:99px; }
      .deck-copy { max-width:190px; }
      .picker-grid { grid-template-columns:repeat(auto-fill,minmax(39px,1fr)); gap:7px; max-height:190px; }
      .workspace { min-height:440px; height:68vh; }
      .placed-card { width:clamp(74.8px,23.1vw,103.4px); }
      .zoom-controls { flex-wrap:wrap; }
      .zoom-controls input { flex:1; min-width:100px; }
    }
    @media (prefers-reduced-motion:reduce) { *,*:before,*:after { animation-duration:.01ms !important; transition-duration:.01ms !important; scroll-behavior:auto !important; } }
  `;

  class OracleDeck extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.remaining = Array.from({ length: CARD_COUNT }, (_, i) => i + 1);
      this.placed = [];
      this.pickerOpen = false;
      this.topZ = 1;
      this.drag = null;
      this.shuffleTimer = null;
      this.noticeShown = false;
      this.zoom = 1;
    }

    connectedCallback() {
      if (this.initialized) {
        window.addEventListener('resize', this.resizeHandler);
        this.updateZoomControl();
        return;
      }
      this.initialized = true;
      this.translations = this.loadTranslations();
      this.shuffle(this.remaining);
      this.render();
      this.resizeHandler = () => this.updateZoomControl();
      window.addEventListener('resize', this.resizeHandler);
      if (this.getDailyCount() >= DAILY_RANDOM_LIMIT) {
        this.showNotice('daily');
      }
    }

    disconnectedCallback() {
      if (this.resizeHandler) window.removeEventListener('resize', this.resizeHandler);
    }

    loadTranslations() {
      const translations = { ...DEFAULT_COPY };
      const data = this.querySelector('script[slot="translations"]');
      if (!data) return translations;
      try {
        Object.assign(translations, JSON.parse(data.textContent));
      } catch (error) {
        console.warn('Le dictionnaire de textes du jeu doit être un JSON valide.', error);
      }
      return translations;
    }

    text(key, values = {}) {
      const template = this.translations?.[key] ?? DEFAULT_COPY[key] ?? key;
      return String(template).replace(/\{\{(\w+)\}\}/g, (_, name) => String(values[name] ?? ''));
    }

    htmlText(key, values = {}) {
      return this.text(key, values).replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[character]);
    }

    updateZoomControl() {
      const root = this.shadowRoot;
      const board = root.querySelector('.workspace');
      const slider = root.querySelector('.card-zoom');
      const label = root.querySelector('.zoom-value');
      if (!board || !slider || !label) return;
      const mobile = window.matchMedia('(max-width:650px)').matches;
      const viewportWidth = document.documentElement.clientWidth;
      const baseWidth = mobile
        ? Math.min(103.4, Math.max(74.8, viewportWidth * 0.231))
        : Math.min(132, Math.max(81.4, viewportWidth * 0.11));
      const mobileLimit = Math.min(board.clientWidth / 3, (board.clientHeight / 3) * (269 / 379));
      const maxWidth = mobile ? mobileLimit : 269;
      const maxPercent = Math.max(100, Math.floor((maxWidth / baseWidth) * 100));
      this.zoom = Math.min(this.zoom, maxPercent / 100);
      slider.max = String(maxPercent);
      slider.value = String(Math.round(this.zoom * 100));
      label.textContent = `${slider.value}%`;
      const maxX = Math.max(0, (board.clientWidth - baseWidth * this.zoom) / board.clientWidth * 100);
      const cardHeight = baseWidth * this.zoom * (379 / 269);
      const maxY = Math.max(0, (board.clientHeight - cardHeight) / board.clientHeight * 100);
      root.querySelectorAll('.placed-card').forEach(element => {
        element.style.setProperty('--card-zoom', String(this.zoom));
        const card = this.placed.find(item => item.id === Number(element.dataset.placed));
        if (card) {
          card.x = Math.min(card.x, maxX);
          card.y = Math.min(card.y, maxY);
          element.style.left = `${card.x}%`;
          element.style.top = `${card.y}%`;
        }
      });
    }

    get assetsBase() {
      const raw = this.getAttribute('cards-base') || './cards/';
      try {
        const base = new URL(raw, COMPONENT_BASE_URL);
        if (!base.pathname.endsWith('/')) base.pathname += '/';
        return base.href;
      } catch {
        return new URL('./cards/', COMPONENT_BASE_URL).href;
      }
    }

    get todayKey() {
      const d = new Date();
      const localDate = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      return STORAGE_PREFIX + localDate;
    }

    getDailyCount() {
      try { return Math.max(0, Number(localStorage.getItem(this.todayKey)) || 0); }
      catch { return 0; }
    }

    setDailyCount(value) {
      try { localStorage.setItem(this.todayKey, String(value)); } catch { /* local storage may be disabled */ }
    }

    shuffle(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }
    }

    shuffleDeck() {
      if (this.shuffleTimer) return;
      const deck = this.shadowRoot.querySelector('.deck');
      if (deck) deck.classList.add('shuffling');
      this.shuffleTimer = window.setTimeout(() => {
        this.shuffle(this.remaining);
        this.shuffleTimer = null;
        this.render();
      }, 630);
    }

    randomDraw() {
      if (this.placed.length >= CARD_LIMIT) {
        this.showNotice('cards');
        return;
      }
      const today = this.getDailyCount();
      if (today >= DAILY_RANDOM_LIMIT) {
        this.showNotice('daily');
        return;
      }
      if (!this.remaining.length) {
        this.showNotice('empty');
        return;
      }
      const [id] = this.remaining.splice(Math.floor(Math.random() * this.remaining.length), 1);
      this.addCard(id);
      const next = today + 1;
      this.setDailyCount(next);
      this.render();
      if (next >= DAILY_RANDOM_LIMIT) this.showNotice('daily');
    }

    selectCard(id) {
      if (this.placed.length >= CARD_LIMIT) {
        this.showNotice('cards');
        return;
      }
      const index = this.remaining.indexOf(id);
      if (index < 0) return;
      this.remaining.splice(index, 1);
      this.addCard(id);
      this.render();
      if (this.placed.length >= CARD_LIMIT) this.showNotice('cards');
    }

    addCard(id) {
      const x = 6 + Math.random() * 64;
      const y = 5 + Math.random() * 58;
      this.placed.push({ id, x, y, z: ++this.topZ });
    }

    restart() {
      this.placed = [];
      this.remaining = Array.from({ length: CARD_COUNT }, (_, i) => i + 1);
      this.shuffle(this.remaining);
      this.pickerOpen = false;
      this.topZ = 1;
      this.noticeShown = false;
      this.render();
    }

    showNotice(type) {
      const dialog = this.shadowRoot.querySelector('.notice');
      const title = this.shadowRoot.querySelector('.notice-title');
      const text = this.shadowRoot.querySelector('.notice-text');
      if (!dialog || !title || !text) return;
      const copy = {
        daily: ['dailyTitle', 'dailyText'],
        cards: ['cardsTitle', 'cardsText'],
        empty: ['emptyTitle', 'emptyText']
      }[type];
      title.textContent = this.text(copy[0]);
      text.textContent = this.text(copy[1]);
      dialog.hidden = false;
      this.noticeShown = true;
      this.shadowRoot.querySelector('.close').focus();
    }

    hideNotice() {
      const dialog = this.shadowRoot.querySelector('.notice');
      if (dialog) dialog.hidden = true;
    }

    cardBack(id) {
      return `<button type="button" class="picker-card" data-card="${id}" aria-label="${this.htmlText('chooseCardAria')}"></button>`;
    }

    render() {
      const dailyCount = this.getDailyCount();
      const canDraw = dailyCount < DAILY_RANDOM_LIMIT && this.placed.length < CARD_LIMIT && this.remaining.length > 0;
      const cards = this.placed.map(card => `
        <button type="button" class="placed-card" data-placed="${card.id}" aria-label="${this.htmlText('moveCardAria')}" style="left:${card.x}%;top:${card.y}%;z-index:${card.z};--card-zoom:${this.zoom}">
          <img src="${this.assetsBase}card-${String(card.id).padStart(2,'0')}.jpg" alt="${this.htmlText('cardAlt', { id: card.id })}" loading="lazy" decoding="async" draggable="false">
        </button>`).join('');
      const picker = this.pickerOpen ? `
        <section class="picker" aria-label="${this.htmlText('pickerAria')}">
          <div class="picker-head"><h2>${this.htmlText('selectHeading')}</h2><span>${this.htmlText('selectIntro')}</span></div>
          <div class="picker-grid">${this.remaining.map(id => this.cardBack(id)).join('')}</div>
        </section>` : '';
      this.shadowRoot.innerHTML = `
        <style>${css}</style>
        <section class="shell" aria-label="${this.htmlText('gameLabel')}">
          <header class="topline">
            <div class="brand"><h1><slot name="title">Ton espace de reconnexion visuelle</slot></h1><p class="brand-subtitle"><slot name="subtitle">L’Oracle des Mille Lys &amp; La Forme du Flux — Deck découverte</slot></p><p class="intro"><slot name="description">Explore les cartes librement et laisse les associations se former. Aucune interprétation n’est fournie.</slot></p></div>
          </header>
          <div class="toolbar" aria-label="${this.htmlText('toolbarLabel')}">
            <button type="button" class="action secondary present">${this.htmlText(this.pickerOpen ? 'hide' : 'present')}</button>
            <button type="button" class="action primary random" ${canDraw ? '' : 'disabled'}>${this.htmlText('random')}</button>
            <span class="toolbar-note">${this.htmlText('toolbarStats', { count: CARD_COUNT, used: dailyCount, limit: DAILY_RANDOM_LIMIT })}</span>
          </div>
          <div class="deck-line">
            <button type="button" class="deck" aria-label="${this.htmlText('shuffleAria')}"><span class="deck-face"></span></button>
            <div class="deck-copy"><strong><slot name="deck-label">Ton paquet</slot></strong><span>${this.htmlText('deckHelp')}</span></div>
          </div>
          ${picker}
          <div class="workspace-wrap">
            <div class="workspace-heading"><h2>${this.htmlText('workspaceTitle')}</h2><span class="counter">${this.htmlText('cardCount', { count: this.placed.length, limit: CARD_LIMIT })}</span></div>
            <div class="zoom-controls"><label for="card-zoom">${this.htmlText('zoomLabel')}</label><input class="card-zoom" id="card-zoom" type="range" min="50" max="100" value="${Math.round(this.zoom * 100)}" step="1" aria-label="${this.htmlText('zoomLabel')}"><span class="zoom-value" aria-live="polite">${Math.round(this.zoom * 100)}%</span></div>
            <div class="workspace" aria-label="${this.htmlText('workspaceAria')}">
              ${this.placed.length ? cards : `<div class="empty"><span>${this.htmlText('emptyFirst')}</span><br><span>${this.htmlText('emptySecond')}</span></div>`}
            </div>
            <div class="restart-row"><span class="restart-label">${this.htmlText('restartLabel')}</span><button type="button" class="restart" aria-label="${this.htmlText('restartAria')}" title="${this.htmlText('restartTitle')}">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.6 9a7 7 0 0 1 11.8-2L20 9M4 15l2.2 2A7 7 0 0 0 18 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button></div>
            <p class="footnote">${this.htmlText('footnote')}</p>
          </div>
          <div class="notice" hidden role="presentation">
            <div class="notice-card" role="alertdialog" aria-modal="true" aria-labelledby="notice-title" aria-describedby="notice-text">
              <span class="notice-icon" aria-hidden="true">✧</span><h2 class="notice-title"></h2><p class="notice-text"></p>
              <button type="button" class="close">${this.htmlText('closeNotice')}</button>
            </div>
          </div>
        </section>`;
      this.bindEvents();
      this.updateZoomControl();
    }

    bindEvents() {
      const root = this.shadowRoot;
      root.querySelector('.present').addEventListener('click', () => {
        this.pickerOpen = !this.pickerOpen;
        this.render();
      });
      root.querySelector('.random').addEventListener('click', () => this.randomDraw());
      root.querySelector('.deck').addEventListener('click', () => this.shuffleDeck());
      root.querySelector('.restart').addEventListener('click', () => this.restart());
      root.querySelector('.card-zoom').addEventListener('input', event => {
        this.zoom = Number(event.target.value) / 100;
        this.updateZoomControl();
      });
      root.querySelector('.close').addEventListener('click', () => this.hideNotice());
      root.querySelector('.notice').addEventListener('click', event => {
        if (event.target.classList.contains('notice')) this.hideNotice();
      });
      root.querySelectorAll('.picker-card').forEach(button => {
        button.addEventListener('click', () => this.selectCard(Number(button.dataset.card)));
      });
      root.querySelectorAll('.placed-card').forEach(card => this.bindDrag(card));
    }

    bindDrag(element) {
      element.addEventListener('pointerdown', event => {
        if (event.button !== undefined && event.button !== 0) return;
        const board = this.shadowRoot.querySelector('.workspace');
        const state = this.placed.find(item => item.id === Number(element.dataset.placed));
        if (!board || !state) return;
        state.z = ++this.topZ;
        element.style.zIndex = String(state.z);
        const box = element.getBoundingClientRect();
        this.drag = { id: state.id, dx: event.clientX - box.left, dy: event.clientY - box.top, element, board };
        element.setPointerCapture(event.pointerId);
        event.preventDefault();
      });
      element.addEventListener('pointermove', event => {
        if (!this.drag || this.drag.element !== element) return;
        const rect = this.drag.board.getBoundingClientRect();
        const width = element.getBoundingClientRect().width;
        const height = element.getBoundingClientRect().height;
        const left = Math.max(0, Math.min(rect.width - width, event.clientX - rect.left - this.drag.dx));
        const top = Math.max(0, Math.min(rect.height - height, event.clientY - rect.top - this.drag.dy));
        element.style.left = `${(left / rect.width) * 100}%`;
        element.style.top = `${(top / rect.height) * 100}%`;
      });
      const finish = () => {
        if (!this.drag || this.drag.element !== element) return;
        const state = this.placed.find(item => item.id === this.drag.id);
        const rect = this.drag.board.getBoundingClientRect();
        const left = parseFloat(element.style.left) || 0;
        const top = parseFloat(element.style.top) || 0;
        const bounds = element.getBoundingClientRect();
        if (state) { state.x = Math.min(left, Math.max(0, 100 - (bounds.width / rect.width) * 100)); state.y = Math.min(top, Math.max(0, 100 - (bounds.height / rect.height) * 100)); }
        this.drag = null;
      };
      element.addEventListener('pointerup', finish);
      element.addEventListener('pointercancel', finish);
      element.addEventListener('lostpointercapture', finish);
    }
  }

  if (!customElements.get('oracle-deck')) customElements.define('oracle-deck', OracleDeck);
})();
