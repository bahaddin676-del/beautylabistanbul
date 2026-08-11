/* =====================================================================
   BEAUTY LAB — App logic
   Language switching · service rendering & filtering · appointment modal
   · gallery uploads (localStorage) · lightbox · nav · scroll effects
   ===================================================================== */
(function () {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const state = {
    lang: 'tr',
    serviceFilter: 'all',
    galleryFilter: 'all',
  };
  // localStorage can throw in sandboxed iframes — never let it break init.
  try { const _l = localStorage.getItem('bl-lang'); if (_l) state.lang = _l; } catch (e) {}
  if (!I18N[state.lang]) state.lang = 'tr';

  const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  const nameOf = (s) => s.name[state.lang] || s.name.en;
  const descOf = (s) => s.desc[state.lang] || s.desc.en;

  /* ---- SVG icon helpers ------------------------------------------- */
  const ICONS = {
    camera:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>',
    whatsapp:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.28-1.38a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.89-7.02zM12.04 20.15h-.01a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.35c0-4.54 3.7-8.24 8.24-8.24a8.2 8.2 0 0 1 8.23 8.24c0 4.54-3.69 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.73 6.73 0 0 1-1.98-1.22 7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.76-1.84-.2-.48-.4-.42-.56-.42l-.47-.01a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.85 2.04c0 1.2.88 2.37 1 2.53.12.16 1.72 2.63 4.17 3.69.58.25 1.04.4 1.4.51.58.19 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.47-.28z"/></svg>',
    clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    arrow:'<svg class="arrow" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };

  /* ================================================================
     I18N — apply strings to all [data-i18n] nodes + placeholders
     ================================================================ */
  function applyStatic() {
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.setAttribute('placeholder', t(el.dataset.i18nPh)); });
    $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  }

  function setLang(lang) {
    if (!I18N[lang]) return;
    state.lang = lang;
    try { localStorage.setItem('bl-lang', lang); } catch (e) {}

    const meta = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir;
    document.title = meta.docTitle;

    applyStatic();
    renderFilters();
    renderServices();
    renderGalleryFilters();
    renderGallery();
    renderInstagram();
    buildServiceOptions();

    $$('.lang button').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
  }

  /* ================================================================
     SERVICES
     ================================================================ */
  function renderFilters() {
    const wrap = $('#serviceFilters');
    wrap.innerHTML = CATEGORIES.map((c) =>
      `<button class="filter${c.id === state.serviceFilter ? ' active' : ''}" data-filter="${c.id}">${c[state.lang]}</button>`
    ).join('');
  }

  function priceMarkup(s) {
    if (s.price === null) return `<div class="price price--request">${t('price_request')}</div>`;
    return `<div class="price"><span class="amount">${s.price}</span><span class="cur">TL</span></div>`;
  }

  function serviceCard(s, i) {
    const laser = s.cat === 'laser' ? ' is-laser' : '';
    const delay = Math.min((i || 0) * 0.045, 0.4);
    return `
      <article class="card${laser}" data-cat="${s.cat}" style="animation-delay:${delay}s">
        <div class="card__body">
          <span class="card__tag">${catLabel(s.cat)}</span>
          <h3 class="card__name">${nameOf(s)}</h3>
          <p class="card__desc">${descOf(s)}</p>
          <div class="card__foot">
            ${priceMarkup(s)}
            <button class="card__book" data-book="${s.id}">${t('book')} ${ICONS.arrow}</button>
          </div>
        </div>
      </article>`;
  }

  function catLabel(id) {
    const c = CATEGORIES.find((x) => x.id === id);
    return c ? c[state.lang] : '';
  }

  function renderServices() {
    const grid = $('#servicesGrid');
    const list = state.serviceFilter === 'all'
      ? SERVICES
      : SERVICES.filter((s) => s.cat === state.serviceFilter);

    // Render synchronously (rAF is throttled in hidden tabs); each card
    // fades up via its own CSS `cardIn` animation.
    grid.innerHTML = list.length
      ? list.map(serviceCard).join('')
      : `<p class="empty-note">—</p>`;
    restorePhotosIn(grid);
  }

  function filterServices(cat) {
    state.serviceFilter = cat;
    $$('#serviceFilters .filter').forEach((b) =>
      b.classList.toggle('active', b.dataset.filter === cat));
    renderServices();
  }

  /* ================================================================
     GALLERY (upload placeholders)
     ================================================================ */
  // layout: {count, cat} — a mix so the grid feels editorial
  const GALLERY_ITEMS = [
    { cat:'nails' }, { cat:'lashes' }, { cat:'salon' }, { cat:'brows' },
    { cat:'results' }, { cat:'laser' }, { cat:'nails' }, { cat:'salon' },
    { cat:'lashes' }, { cat:'results' }, { cat:'brows' }, { cat:'nails' },
  ];

  function renderGalleryFilters() {
    const wrap = $('#galleryFilters');
    wrap.innerHTML = GALLERY_CATS.map((c) =>
      `<button class="filter${c.id === state.galleryFilter ? ' active' : ''}" data-gfilter="${c.id}">${c[state.lang]}</button>`
    ).join('');
  }

  function renderGallery() {
    const grid = $('#galleryGrid');
    const items = state.galleryFilter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((i) => i.cat === state.galleryFilter);

    grid.innerHTML = items.map((it, i) =>
      `<div class="gallery-cell" style="animation-delay:${i * 0.04}s">
         ${placeholderMarkup('gal-' + it.cat + '-' + i, it.cat)}
       </div>`
    ).join('');
    restorePhotosIn(grid);
  }

  function filterGallery(cat) {
    state.galleryFilter = cat;
    $$('#galleryFilters .filter').forEach((b) =>
      b.classList.toggle('active', b.dataset.gfilter === cat));
    renderGallery();
  }

  // Instagram strip — a fixed set of upload placeholders
  function renderInstagram() {
    const grid = $('#igGrid');
    if (!grid) return;
    const cats = ['results', 'nails', 'lashes', 'brows', 'salon', 'laser'];
    grid.innerHTML = cats.map((c, i) =>
      `<div class="gallery-cell">${placeholderMarkup('ig-' + i, c)}</div>`).join('');
    restorePhotosIn(grid);
  }

  /* ================================================================
     PHOTO PLACEHOLDER (reusable) + persistence
     ================================================================ */
  function placeholderMarkup(id, cat) {
    return `
      <div class="ph" data-ph="${id}" data-cat="${cat || ''}" role="button" tabindex="0"
           aria-label="${t('ph_add')}">
        <button class="ph__remove" data-remove aria-label="remove">&times;</button>
        <div class="ph__body">
          <span class="ph__icon">${ICONS.camera}</span>
          <span class="ph__title">${t('ph_title')}</span>
          <span class="ph__hint">${ICONS.plus2()}<b>${t('ph_add')}</b></span>
        </div>
      </div>`;
  }
  ICONS.plus2 = () => '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" style="vertical-align:-1px"><path d="M12 5v14M5 12h14"/></svg>';

  const photoStore = {
    key: (id) => 'bl-photo-' + id,
    get(id) { try { return localStorage.getItem(this.key(id)); } catch (e) { return null; } },
    set(id, data) { try { localStorage.setItem(this.key(id), data); return true; } catch (e) { return false; } },
    del(id) { try { localStorage.removeItem(this.key(id)); } catch (e) {} },
  };
  const sessionPhotos = {}; // fallback if storage is full/unavailable

  function paintPhoto(ph, dataUrl) {
    ph.classList.add('has-photo');
    let img = ph.querySelector('img.ph-img');
    if (!img) {
      img = document.createElement('img');
      img.className = 'ph-img';
      img.alt = 'Beauty Lab';
      ph.insertBefore(img, ph.firstChild);
    }
    img.src = dataUrl;
  }

  function clearPhoto(ph) {
    ph.classList.remove('has-photo');
    const img = ph.querySelector('img.ph-img');
    if (img) img.remove();
  }

  function restorePhotosIn(scope) {
    $$('.ph', scope).forEach((ph) => {
      const id = ph.dataset.ph;
      const data = photoStore.get(id) || sessionPhotos[id];
      if (data) paintPhoto(ph, data);
    });
  }

  // Resize an uploaded image so it fits comfortably in localStorage
  function processFile(file, cb) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const max = 1100;
        let { width: w, height: h } = img;
        if (w > max || h > max) {
          const r = Math.min(max / w, max / h);
          w = Math.round(w * r); h = Math.round(h * r);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        try { cb(canvas.toDataURL('image/jpeg', 0.82)); }
        catch (err) { cb(e.target.result); }
      };
      img.onerror = () => cb(e.target.result);
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  let activePh = null;
  const fileInput = $('#photoInput');

  function triggerUpload(ph) {
    activePh = ph;
    fileInput.value = '';
    fileInput.click();
  }

  function initPhotoUploads() {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file || !activePh) return;
      const ph = activePh;
      processFile(file, (dataUrl) => {
        paintPhoto(ph, dataUrl);
        const id = ph.dataset.ph;
        const ok = photoStore.set(id, dataUrl);
        if (ok) { toast(t('toast_saved')); }
        else { sessionPhotos[id] = dataUrl; toast(t('toast_nostore')); }
      });
    });

    // Event delegation for all placeholders across the page
    document.addEventListener('click', (e) => {
      const remove = e.target.closest('[data-remove]');
      if (remove) {
        e.stopPropagation();
        const ph = remove.closest('.ph');
        clearPhoto(ph);
        photoStore.del(ph.dataset.ph);
        delete sessionPhotos[ph.dataset.ph];
        toast(t('toast_removed'));
        return;
      }
      const ph = e.target.closest('.ph');
      if (!ph || ph.hasAttribute('data-static')) return;
      if (ph.classList.contains('has-photo')) {
        const img = ph.querySelector('img.ph-img');
        if (img) openLightbox(img.src);
      } else {
        triggerUpload(ph);
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('ph')) {
        e.preventDefault();
        if (!e.target.classList.contains('has-photo')) triggerUpload(e.target);
      }
    });
  }

  /* ================================================================
     APPOINTMENT MODAL
     ================================================================ */
  const modal = $('#bookModal');

  function buildServiceOptions() {
    const sel = $('#f_service');
    if (!sel) return;
    const current = sel.value;
    const groups = CATEGORIES.filter((c) => c.id !== 'all').map((c) => {
      const opts = SERVICES.filter((s) => s.cat === c.id)
        .map((s) => `<option value="${s.id}">${nameOf(s)}</option>`).join('');
      return `<optgroup label="${c[state.lang]}">${opts}</optgroup>`;
    }).join('');
    sel.innerHTML = `<option value="" disabled selected>${t('f_service_ph')}</option>${groups}`;
    if (current) sel.value = current;
  }

  function openModal(serviceId) {
    modal.classList.remove('success');
    if (serviceId) { const sel = $('#f_service'); if (sel) sel.value = serviceId; }
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const n = $('#f_name'); if (n) n.focus(); }, 300);
  }
  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { modal.classList.remove('success'); $('#bookForm').reset(); }, 400);
  }

  function collect() {
    const sel = $('#f_service');
    const svc = SERVICES.find((s) => s.id === sel.value);
    return {
      name: $('#f_name').value.trim(),
      phone: $('#f_phone').value.trim(),
      service: svc ? nameOf(svc) : sel.value,
      date: $('#f_date').value,
      time: $('#f_time').value,
      notes: $('#f_notes').value.trim(),
    };
  }

  function showSuccess(d) {
    $('#sumName').textContent = d.name || '—';
    $('#sumService').textContent = d.service || '—';
    $('#sumDate').textContent = d.date || '—';
    $('#sumTime').textContent = d.time || '—';
    modal.classList.add('success');
    burstSparkles();
  }

  function toWhatsApp(d) {
    const lines = [
      t('wa_intro'), '',
      `${t('sum_name')}: ${d.name}`,
      `${t('f_phone')}: ${d.phone}`,
      `${t('sum_service')}: ${d.service}`,
      `${t('sum_date')}: ${d.date}`,
      `${t('sum_time')}: ${d.time}`,
      d.notes ? `${t('f_notes')}: ${d.notes}` : ''
    ].filter(Boolean).join('\n');
    return `https://wa.me/${SALON.whatsapp}?text=${encodeURIComponent(lines)}`;
  }

  function initModal() {
    // Bookings go exclusively through WhatsApp. Submitting the form
    // (button click or Enter) validates, opens WhatsApp with the details
    // pre-filled, then shows the confirmation screen.
    $('#bookForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!e.target.reportValidity()) return;
      const d = collect();
      window.open(toWhatsApp(d), '_blank', 'noopener');
      showSuccess(d);
    });
    $$('[data-open-book]').forEach((b) =>
      b.addEventListener('click', (e) => { e.preventDefault(); openModal(b.dataset.service || ''); }));
    $('#modalClose').addEventListener('click', closeModal);
    $('#successClose').addEventListener('click', closeModal);
    $('#modalOverlay').addEventListener('click', closeModal);

    // delegation for dynamically rendered book buttons
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-book]');
      if (b) openModal(b.dataset.book);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { if (modal.classList.contains('open')) closeModal(); if ($('#lightbox').classList.contains('open')) closeLightbox(); }
    });

    // set date min = today
    const dt = $('#f_date');
    if (dt) dt.min = new Date().toISOString().split('T')[0];
  }

  function burstSparkles() {
    const ring = $('.success__ring');
    if (!ring) return;
    ['✦', '✧', '❁', '✦'].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'success__spark';
      s.textContent = ch;
      const ang = (i / 4) * Math.PI * 2;
      s.style.left = (50 + Math.cos(ang) * 60) + '%';
      s.style.top = (50 + Math.sin(ang) * 60) + '%';
      s.style.animationDelay = (0.1 + i * 0.08) + 's';
      ring.appendChild(s);
      setTimeout(() => s.remove(), 1400);
    });
  }

  /* ================================================================
     LIGHTBOX
     ================================================================ */
  const lightbox = $('#lightbox');
  function openLightbox(src) {
    $('#lightboxImg').src = src;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('open');
    if (!modal.classList.contains('open')) document.body.style.overflow = '';
  }
  function initLightbox() {
    $('#lightboxClose').addEventListener('click', closeLightbox);
    $('#lightboxOverlay').addEventListener('click', closeLightbox);
  }

  /* ================================================================
     TOAST
     ================================================================ */
  let toastTimer;
  function toast(msg) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ================================================================
     NAV · scroll · reveal
     ================================================================ */
  function initNav() {
    const nav = $('#nav');
    const burger = $('#burger');
    const links = $('#navLinks');
    const backdrop = $('#menuBackdrop');
    const progress = $('#progress');
    const toTop = $('#toTop');

    const closeMenu = () => nav.classList.remove('menu-open');
    burger.addEventListener('click', () => nav.classList.toggle('menu-open'));
    backdrop.addEventListener('click', closeMenu);
    $$('#navLinks a').forEach((a) => a.addEventListener('click', closeMenu));

    // smooth scroll w/ offset
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const y = target.getBoundingClientRect().top + window.scrollY - 62;
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });

    const sections = ['home', 'about', 'services', 'gallery', 'instagram', 'contact']
      .map((id) => document.getElementById(id)).filter(Boolean);

    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle('scrolled', y > 30);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
      toTop.classList.toggle('show', y > 500);

      // scrollspy
      let current = sections[0] ? sections[0].id : '';
      sections.forEach((sec) => { if (y >= sec.offsetTop - 120) current = sec.id; });
      $$('#navLinks a').forEach((a) =>
        a.classList.toggle('active', a.getAttribute('href') === '#' + current));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  function initReveal() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in-view'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));
  }

  /* Inject SVG icons into static markup slots */
  function initIcons() {
    $$('.ph__icon').forEach((el) => { if (!el.innerHTML.trim()) el.innerHTML = ICONS.camera; });
    $$('[data-ic]').forEach((el) => { el.innerHTML = ICONS[el.dataset.ic] || ''; });
    $$('.ig__handle .icon, .footer__social .icon').forEach((el) => { el.innerHTML = ICONS.ig; });
    $$('.wa-ico').forEach((el) => { el.innerHTML = ICONS.whatsapp; });
  }

  /* Floating sparkles in hero */
  function initSparkles() {
    const host = $('#heroSparkles');
    if (!host) return;
    const marks = ['✦', '✧', '❁', '✦', '✧'];
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle';
      s.textContent = marks[i % marks.length];
      s.style.left = (8 + Math.random() * 84) + '%';
      s.style.top = (8 + Math.random() * 80) + '%';
      s.style.fontSize = (0.7 + Math.random() * 1.1) + 'rem';
      s.style.animationDelay = (Math.random() * 4) + 's';
      s.style.animationDuration = (3 + Math.random() * 3) + 's';
      host.appendChild(s);
    }
  }

  /* ================================================================
     INIT
     ================================================================ */
  function init() {
    // language buttons
    $$('.lang button').forEach((b) =>
      b.addEventListener('click', () => setLang(b.dataset.lang)));

    // filter delegation
    $('#serviceFilters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (b) filterServices(b.dataset.filter);
    });
    $('#galleryFilters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-gfilter]');
      if (b) filterGallery(b.dataset.gfilter);
    });

    initPhotoUploads();
    initModal();
    initLightbox();
    initNav();
    initIcons();
    initSparkles();

    setLang(state.lang);   // renders everything
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
