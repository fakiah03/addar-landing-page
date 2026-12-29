/**
 * ==========================================================================
 * ADDAR BEAUTY 2027 — Main Application Controller (js/app.js)
 * ==========================================================================
 * Mengurus aliran progressive disclosure (Sapaan -> Kejutan -> Cabutan Bertuah
 * -> Pilih Pakej -> Tempahan [Order Summary -> Flow A Self Checkout / Flow B WhatsApp]),
 * simpanan cart, pengiraan integer sen, dan integrasi event analytics.
 */

(function () {
  'use strict';

  const CAMPAIGN = window.ADDAR_CAMPAIGN;
  const PRODUCTS = window.ADDAR_PRODUCTS;
  const SHIPPING = window.ADDAR_SHIPPING;
  const WHATSAPP = window.ADDAR_WHATSAPP;
  const ANALYTICS = window.AddarAnalytics;
  const CHECKOUT = window.AddarCheckout;

  const CART_STORAGE_KEY = 'addar_2027_cart_v2';
  const SKIN_STORAGE_KEY = 'addar_2027_skin_v2';

  const STEP_ORDER = ['greeting', 'surprise', 'luckydraw', 'shop', 'checkout'];

  const state = {
    currentStep: 'greeting',
    maxReachedIndex: 0,
    selectedSkinId: sessionStorage.getItem(SKIN_STORAGE_KEY) || null,
    activeCategory: 'semua',
    cart: {}, // { [packageId]: { qty: number, shades: string[] } }
    thresholdReachedLogged: false,
    checkoutSubView: 'summary', // 'summary' | 'self' | 'confirmation'
    selectedPaymentMethod: 'online',
    selectedState: '',
    shareSkinInWhatsApp: false,
  };

  // Helper utilities
  const $ = (sel) => document.querySelector(sel);
  const formatRM = (sen) => 'RM' + (sen / 100).toFixed(2);
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. CART INITIALIZATION & PERSISTENCE (NEVER LOST ON BACK NAVIGATION)
  // =========================================================================
  function initCart() {
    let saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(CART_STORAGE_KEY) || '{}');
    } catch (_) {
      saved = {};
    }

    PRODUCTS.packages.forEach((pkg) => {
      const existing = saved[pkg.packageId];
      const qty = existing && Number.isInteger(existing.qty) && existing.qty >= 0 ? existing.qty : 0;
      const neededUnits = pkg.isFoundation ? Math.max(1, qty) * pkg.foundationUnitsPerPack : 0;
      const shades = [];
      if (pkg.isFoundation) {
        for (let i = 0; i < neededUnits; i++) {
          const prev = existing && Array.isArray(existing.shades) ? existing.shades[i] : null;
          shades.push(prev === 'MEDIUM' ? 'MEDIUM' : 'LIGHT');
        }
      }
      state.cart[pkg.packageId] = { qty, shades };
    });
  }

  function saveCart() {
    try {
      sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch (_) {
      // Ignore storage quota issues
    }
  }

  function syncFoundationShades(pkg) {
    if (!pkg.isFoundation) return;
    const entry = state.cart[pkg.packageId];
    const targetUnits = Math.max(1, entry.qty) * pkg.foundationUnitsPerPack;
    while (entry.shades.length < targetUnits) {
      entry.shades.push('LIGHT');
    }
    if (entry.shades.length > targetUnits) {
      entry.shades.length = targetUnits;
    }
  }

  function getSelectedItems() {
    return PRODUCTS.packages
      .map((pkg) => {
        const entry = state.cart[pkg.packageId];
        return {
          pkg,
          qty: entry.qty,
          shades: pkg.isFoundation ? entry.shades.slice(0, entry.qty * pkg.foundationUnitsPerPack) : [],
        };
      })
      .filter((item) => item.qty > 0);
  }

  function getCartTotals() {
    const items = getSelectedItems();
    const totalPackages = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotalSen = items.reduce((sum, i) => sum + i.pkg.priceSen * i.qty, 0);
    return { items, totalPackages, subtotalSen };
  }

  // =========================================================================
  // 2. HYDRATE STATIC CONTENT FROM MODULAR CONFIGS
  // =========================================================================
  function hydrateStaticContent() {
    // Brand Logo (replace fallback emblem + text with official logo)
    if (CAMPAIGN.brand.logoImageUrl) {
      const lockup = $('#btn-brand-home');
      lockup.innerHTML =
        '<img class="brand-logo-img" src="' +
        CAMPAIGN.brand.logoImageUrl +
        '" alt="' +
        CAMPAIGN.brand.name +
        '">';
    }

    // Header & Floating WhatsApp
    $('#btn-skip-promo').textContent = CAMPAIGN.copywriting.skipButton;
    const enquiryUrl = WHATSAPP.buildEnquiryUrl();
    $('#floating-wa').href = enquiryUrl;
    $('#btn-ask-lin-first').href = enquiryUrl;
    $('#footer-wa-num').textContent = WHATSAPP.displayNumber;

    // Step 1 & 2: Greeting
    const g = CAMPAIGN.copywriting.greeting;
    $('#g-eyebrow').textContent = g.eyebrow;
    $('#g-headline').textContent = g.headline;
    $('#g-paragraphs').innerHTML = g.paragraphs.map((p) => '<p>' + p + '</p>').join('');
    $('#g-portrait').src = CAMPAIGN.brand.kakLinPortrait;
    $('#g-consultant-name').textContent = CAMPAIGN.brand.kakLinName;
    $('#g-consultant-title').textContent = CAMPAIGN.brand.kakLinTitle;
    $('#g-question').textContent = g.question;
    $('#g-hint').textContent = g.hint;
    $('#btn-to-surprise').textContent = g.continueBtn;

    // Step 3: Surprise
    const s = CAMPAIGN.copywriting.surprise;
    $('#s-eyebrow').textContent = s.eyebrow;
    $('#s-headline').textContent = s.headline;
    $('#s-body').textContent = s.body;
    $('#btn-open-gift').textContent = s.buttonText;
    $('#s-gift-img').src = CAMPAIGN.brand.giftBoxImage;
    $('#s-tap-hint').textContent = s.tapHint;

    // Step 4: Lucky Draw
    const ld = CAMPAIGN.luckyDraw;
    $('#ld-title').textContent = ld.title;
    $('#ld-subheadline').textContent = ld.subheadline;
    $('#ld-paragraphs').innerHTML = CAMPAIGN.copywriting.luckyDraw.paragraphs
      .map((p) => '<p class="lead-copy">' + p + '</p>')
      .join('');
    $('#ld-period-label').textContent = ld.periodLabel;
    $('#ld-period-value').textContent = ld.periodValue;
    $('#ld-disclaimer').textContent = ld.verificationDisclaimer;
    $('#btn-want-to-win').textContent = CAMPAIGN.copywriting.luckyDraw.buttonText;

    renderPlaceholderSlot(
      $('#ld-poster-slot'),
      ld.posterImageUrl,
      ld.posterPlaceholderTitle,
      ld.posterPlaceholderNote
    );
    renderPlaceholderSlot(
      $('#ld-prize-slot'),
      ld.prizeImageUrl,
      ld.prizePlaceholderTitle,
      ld.prizePlaceholderNote
    );

    $('#ld-join-steps').innerHTML = ld.howToJoinSteps.map((step) => '<li>' + step + '</li>').join('');
    $('#ld-terms-list').innerHTML = ld.termsAccordion
      .map(
        (acc) =>
          '<details>' +
          '<summary>' +
          acc.title +
          '</summary>' +
          '<div class="accordion-body"><ul>' +
          acc.points.map((pt) => '<li>' + pt + '</li>').join('') +
          '</ul></div>' +
          '</details>'
      )
      .join('');

    // Step 5: Soft Selling
    const ss = CAMPAIGN.copywriting.softSelling;
    $('#shop-eyebrow').textContent = ss.eyebrow;
    $('#shop-headline').textContent = ss.headline;
    $('#shop-paragraphs').innerHTML = ss.paragraphs.map((p) => '<p>' + p + '</p>').join('');
    $('#shop-ask-lin-label').textContent = ss.askLinButton;
    $('#shop-sample-note').textContent = ss.sampleNote;

    // Step 7 & 8: Order Summary & Checkout Method
    const os = CAMPAIGN.copywriting.orderSummary;
    $('#summary-headline').textContent = os.headline;
    $('#empty-cart-title').textContent = os.emptyTitle;
    $('#empty-cart-desc').textContent = os.emptyDesc;
    $('#btn-empty-back-shop').textContent = os.emptyCta;

    const cm = CAMPAIGN.copywriting.checkoutMethod;
    $('#method-headline').textContent = cm.headline;
    $('#method-subheadline').textContent = cm.subheadline;
    $('#opt-a-title').textContent = cm.optionA.title;
    $('#opt-a-desc').textContent = cm.optionA.description;
    $('#opt-a-benefits').innerHTML = cm.optionA.benefits.map((b) => '<li>' + b + '</li>').join('');
    $('#btn-choose-self').textContent = cm.optionA.buttonText;

    $('#opt-b-title').textContent = cm.optionB.title;
    $('#opt-b-desc').textContent = cm.optionB.description;
    $('#opt-b-benefits').innerHTML = cm.optionB.benefits.map((b) => '<li>' + b + '</li>').join('');
    $('#btn-choose-wa').textContent = cm.optionB.buttonText;

    // Self Checkout: States & Payment Methods
    const stateSelect = $('#co-state');
    SHIPPING.states.forEach((st) => {
      const opt = document.createElement('option');
      opt.value = st.name;
      opt.textContent = st.name + (st.region === 'sabah_sarawak' ? ' (Sabah & Sarawak)' : '');
      stateSelect.appendChild(opt);
    });

    $('#cod-policy-title').textContent = SHIPPING.codPolicy.title;
    $('#cod-policy-summary').textContent = SHIPPING.codPolicy.summary;
    $('#cod-policy-checkbox-label').textContent = SHIPPING.codPolicy.checkboxLabel;

    renderPaymentOptions();
  }

  function renderPlaceholderSlot(container, imgUrl, title, note) {
    if (imgUrl) {
      container.classList.add('has-image');
      container.innerHTML = '<img src="' + imgUrl + '" alt="' + title + '">';
    } else {
      container.innerHTML =
        '<p class="placeholder-title">' +
        title +
        '</p>' +
        '<figcaption class="placeholder-note">' +
        note +
        '</figcaption>';
    }
  }

  // =========================================================================
  // 3. STEP NAVIGATION & PROGRESS INDICATOR
  // =========================================================================
  function goToStep(stepId, options) {
    const opts = options || {};
    const targetIdx = STEP_ORDER.indexOf(stepId);
    if (targetIdx < 0) return;

    // Track abandonment if user leaves Self Checkout without submitting
    if (
      state.currentStep === 'checkout' &&
      state.checkoutSubView === 'self' &&
      stepId !== 'checkout'
    ) {
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('checkout_abandoned', {
        cartValueSen: subtotalSen,
        checkoutMethod: 'self_checkout',
        paymentMethod: state.selectedPaymentMethod,
      });
    }

    state.currentStep = stepId;
    if (targetIdx > state.maxReachedIndex) {
      state.maxReachedIndex = targetIdx;
    }

    document.querySelectorAll('.step-view').forEach((sec) => {
      sec.hidden = sec.dataset.step !== stepId;
    });

    // Update header skip button visibility
    $('#btn-skip-promo').hidden = stepId === 'shop' || stepId === 'checkout';

    renderProgressNav();

    if (stepId === 'luckydraw') {
      ANALYTICS.track('lucky_draw_viewed');
    } else if (stepId === 'shop') {
      renderCategories();
      renderProducts();
      updateShopProgress();
      ANALYTICS.track('product_viewed', { category: state.activeCategory });
    } else if (stepId === 'checkout') {
      setCheckoutSubView(opts.subView || 'summary');
    }

    updateStickyCart();

    if (!opts.skipScroll) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      $('#main-content').focus({ preventScroll: true });
    }
  }

  function renderProgressNav() {
    const list = $('#journey-steps');
    if (!list) return;
    const currentIdx = STEP_ORDER.indexOf(state.currentStep);
    list.innerHTML = CAMPAIGN.copywriting.progressSteps
      .map((st, idx) => {
        const isActive = idx === currentIdx;
        const isDone = idx < currentIdx;
        const canClick = idx <= state.maxReachedIndex || st.id === 'shop';
        return (
          '<li class="journey-step' +
          (isActive ? ' is-active' : '') +
          (isDone ? ' is-done' : '') +
          '">' +
          '<button type="button" class="step-btn" data-nav-step="' +
          st.id +
          '"' +
          (canClick ? '' : ' disabled') +
          (isActive ? ' aria-current="step"' : '') +
          '>' +
          '<span class="step-num">' +
          (isDone ? '✓' : idx + 1) +
          '</span>' +
          '<span>' +
          st.label +
          '</span>' +
          '</button>' +
          '</li>'
        );
      })
      .join('');

    list.querySelectorAll('[data-nav-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dest = btn.dataset.navStep;
        if (dest === 'checkout') {
          goToStep('checkout', { subView: 'summary' });
        } else {
          goToStep(dest);
        }
      });
    });
  }

  // =========================================================================
  // 4. STEP 1 & 2 — GREETING INTERACTION
  // =========================================================================
  function renderSkinChoices() {
    const container = $('#skin-choices');
    container.innerHTML = CAMPAIGN.copywriting.greeting.skinOptions
      .map((opt) => {
        const selected = state.selectedSkinId === opt.id;
        return (
          '<button type="button" class="skin-card' +
          (selected ? ' is-selected' : '') +
          '" data-skin-id="' +
          opt.id +
          '" aria-pressed="' +
          selected +
          '">' +
          '<span class="skin-emoji" aria-hidden="true">' +
          opt.emoji +
          '</span>' +
          '<span class="skin-text">' +
          opt.label +
          '</span>' +
          '<span class="skin-check" aria-hidden="true">✓</span>' +
          '</button>'
        );
      })
      .join('');

    container.querySelectorAll('.skin-card').forEach((btn) => {
      btn.addEventListener('click', () => handleSkinChoice(btn.dataset.skinId));
    });
  }

  function handleSkinChoice(skinId) {
    state.selectedSkinId = skinId;
    sessionStorage.setItem(SKIN_STORAGE_KEY, skinId);

    // Privacy rule: Do NOT send the customer's skin condition answer in analytics!
    ANALYTICS.track('greeting_answered');

    renderSkinChoices();
    const opt = CAMPAIGN.copywriting.greeting.skinOptions.find((o) => o.id === skinId);
    if (opt) {
      $('#kak-lin-reply-text').textContent = opt.reply;
      const box = $('#kak-lin-reply-box');
      box.hidden = false;
      box.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }

  // =========================================================================
  // 5. STEP 3 — GIFT OPENING & SUBTLE GOLD CONFETTI
  // =========================================================================
  function launchGoldConfetti() {
    if (prefersReducedMotion()) return;
    const layer = $('#confetti-layer');
    const colors = ['#D4AF37', '#F2D57E', '#B91C1C', '#E8C563', '#FFF5F5'];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 96 + 2 + '%';
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
      piece.style.setProperty('--dur', (1.5 + Math.random() * 0.9).toFixed(2) + 's');
      piece.style.setProperty('--drift', (Math.random() * 90 - 45).toFixed(0) + 'px');
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 2600);
    }
  }

  function handleOpenGift() {
    ANALYTICS.track('gift_opened');
    const btn = $('#gift-box-btn');
    btn.classList.add('is-opening');
    launchGoldConfetti();

    setTimeout(
      () => {
        btn.classList.remove('is-opening');
        goToStep('luckydraw');
      },
      prefersReducedMotion() ? 60 : 520
    );
  }

  // =========================================================================
  // 6. STEP 5 & 6 — CATEGORIES, PRODUCT SELECTION & PROGRESS BAR
  // =========================================================================
  function renderCategories() {
    const grid = $('#category-cards');
    grid.innerHTML = PRODUCTS.categories
      .map((cat) => {
        const active = state.activeCategory === cat.id;
        return (
          '<button type="button" class="cat-card' +
          (active ? ' is-active' : '') +
          '" data-cat-id="' +
          cat.id +
          '" aria-pressed="' +
          active +
          '">' +
          '<img src="' +
          cat.image +
          '" alt="" width="64" height="64">' +
          '<span>' +
          cat.label +
          '</span>' +
          '</button>'
        );
      })
      .join('');

    grid.querySelectorAll('.cat-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.catId;
        ANALYTICS.track('product_category_selected', { category: state.activeCategory });
        renderCategories();
        renderProducts();
        $('#products-anchor').scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    });
  }

  function getFilteredPackages() {
    if (state.activeCategory === 'semua') return PRODUCTS.packages;
    if (state.activeCategory === 'set-lengkap') {
      return PRODUCTS.packages.filter((p) => p.isSetLengkap);
    }
    return PRODUCTS.packages.filter((p) => p.category === state.activeCategory);
  }

  function renderProducts() {
    const catObj = PRODUCTS.categories.find((c) => c.id === state.activeCategory);
    $('#active-category-heading').textContent =
      state.activeCategory === 'semua'
        ? 'Semua Pakej Promosi'
        : 'Pakej ' + (catObj ? catObj.label : '');

    const list = getFilteredPackages();
    const grid = $('#products-grid');

    grid.innerHTML = list
      .map((pkg) => {
        const entry = state.cart[pkg.packageId];
        const qty = entry.qty;
        const isSelected = qty > 0;

        const freeGiftHtml =
          pkg.freeGifts && pkg.freeGifts.length > 0
            ? '<ul class="free-gifts-list">' +
              pkg.freeGifts.map((g) => '<li>🎁 ' + g + '</li>').join('') +
              '</ul>'
            : '';

        // Foundation per-unit shade selector
        let shadesHtml = '';
        if (pkg.isFoundation) {
          syncFoundationShades(pkg);
          const unitCount = Math.max(1, qty) * pkg.foundationUnitsPerPack;
          const rows = [];
          for (let i = 0; i < unitCount; i++) {
            const selId = 'shade-' + pkg.packageId + '-' + i;
            const currentVal = entry.shades[i] || 'LIGHT';
            const unitLabel = unitCount > 1 ? 'Warna Unit ' + (i + 1) : 'Pilihan Warna';
            rows.push(
              '<div class="shade-unit-row">' +
                '<label for="' +
                selId +
                '">' +
                unitLabel +
                '</label>' +
                '<select class="shade-select" id="' +
                selId +
                '" data-pkg-id="' +
                pkg.packageId +
                '" data-unit-idx="' +
                i +
                '">' +
                pkg.shades
                  .map(
                    (sh) =>
                      '<option value="' +
                      sh +
                      '"' +
                      (currentVal === sh ? ' selected' : '') +
                      '>' +
                      sh +
                      '</option>'
                  )
                  .join('') +
                '</select>' +
                '</div>'
            );
          }
          shadesHtml =
            '<div class="shades-box">' +
            '<p class="shades-title">Pilih Warna Foundation Green Tea:</p>' +
            rows.join('') +
            '</div>';
        }

        const controlsHtml = isSelected
          ? '<div class="qty-control-row">' +
            '<div class="qty-stepper">' +
            '<button type="button" class="qty-btn" data-cart-action="dec" data-pkg-id="' +
            pkg.packageId +
            '" aria-label="Kurangkan kuantiti ' +
            pkg.productName +
            ' ' +
            pkg.packageName +
            '">−</button>' +
            '<span class="qty-count">' +
            qty +
            '</span>' +
            '<button type="button" class="qty-btn" data-cart-action="inc" data-pkg-id="' +
            pkg.packageId +
            '" aria-label="Tambahkan kuantiti ' +
            pkg.productName +
            ' ' +
            pkg.packageName +
            '">+</button>' +
            '</div>' +
            '<div class="qty-right">' +
            '<span class="qty-subtotal">' +
            formatRM(pkg.priceSen * qty) +
            '</span>' +
            '<button type="button" class="btn-remove-inline" data-cart-action="remove" data-pkg-id="' +
            pkg.packageId +
            '">Buang</button>' +
            '</div>' +
            '</div>'
          : '<button type="button" class="btn-add-pkg" data-cart-action="add" data-pkg-id="' +
            pkg.packageId +
            '">NAK PAKEJ INI</button>';

        return (
          '<article class="product-card' +
          (isSelected ? ' is-selected' : '') +
          '">' +
          '<div class="product-media">' +
          '<img src="' +
          pkg.image +
          '" alt="' +
          pkg.imageAlt +
          '" loading="lazy" width="768" height="512">' +
          '<span class="pkg-tag">' +
          pkg.packageName +
          '</span>' +
          (isSelected ? '<span class="selected-pill">✓ Dipilih</span>' : '') +
          '</div>' +
          '<div class="product-body">' +
          '<h3 class="product-title">' +
          pkg.productName +
          '</h3>' +
          '<p class="product-contents">' +
          pkg.contents +
          '</p>' +
          freeGiftHtml +
          shadesHtml +
          '<div class="price-row">' +
          '<span class="price-label">Harga Promosi</span>' +
          '<strong class="price-promo">' +
          formatRM(pkg.priceSen) +
          '</strong>' +
          '</div>' +
          controlsHtml +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    // Bind shade dropdowns
    grid.querySelectorAll('.shade-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const pkgId = e.target.dataset.pkgId;
        const unitIdx = Number(e.target.dataset.unitIdx);
        state.cart[pkgId].shades[unitIdx] = e.target.value;
        saveCart();
      });
    });

    // Bind add / inc / dec / remove buttons
    grid.querySelectorAll('[data-cart-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateCartItem(btn.dataset.pkgId, btn.dataset.cartAction);
      });
    });
  }

  function updateCartItem(packageId, action) {
    const pkg = PRODUCTS.packages.find((p) => p.packageId === packageId);
    if (!pkg) return;
    const entry = state.cart[packageId];
    const prevQty = entry.qty;

    if (action === 'add' || action === 'inc') {
      entry.qty += 1;
    } else if (action === 'dec') {
      entry.qty = Math.max(0, entry.qty - 1);
    } else if (action === 'remove') {
      entry.qty = 0;
    }

    syncFoundationShades(pkg);
    saveCart();

    const { subtotalSen } = getCartTotals();

    // Analytics tracking
    if (prevQty === 0 && entry.qty > 0) {
      ANALYTICS.track('product_selected', {
        productId: pkg.productId,
        packageId: pkg.packageId,
        quantity: entry.qty,
        cartValueSen: subtotalSen,
      });
      ANALYTICS.track('add_to_cart', {
        productId: pkg.productId,
        packageId: pkg.packageId,
        quantity: entry.qty,
        cartValueSen: subtotalSen,
      });
    } else if (entry.qty === 0 && prevQty > 0) {
      ANALYTICS.track('remove_from_cart', {
        productId: pkg.productId,
        packageId: pkg.packageId,
        quantity: 0,
        cartValueSen: subtotalSen,
      });
    } else if (entry.qty !== prevQty) {
      ANALYTICS.track('quantity_updated', {
        productId: pkg.productId,
        packageId: pkg.packageId,
        quantity: entry.qty,
        cartValueSen: subtotalSen,
      });
    }

    // Lucky Draw RM100 threshold tracking
    if (subtotalSen >= CAMPAIGN.luckyDraw.minSpendSen && !state.thresholdReachedLogged) {
      state.thresholdReachedLogged = true;
      ANALYTICS.track('lucky_draw_threshold_reached', { cartValueSen: subtotalSen });
    } else if (subtotalSen < CAMPAIGN.luckyDraw.minSpendSen) {
      state.thresholdReachedLogged = false;
    }

    if (state.currentStep === 'shop') {
      renderProducts();
      updateShopProgress();
    } else if (state.currentStep === 'checkout') {
      renderOrderSummary();
    }

    updateStickyCart();
  }

  function getProgressCopy(subtotalSen) {
    const minSen = CAMPAIGN.luckyDraw.minSpendSen;
    const pct = Math.min(100, (subtotalSen / minSen) * 100);
    const qualified = subtotalSen >= minSen;

    let msg;
    if (qualified) {
      msg = 'Tahniah Kak! Nilai pilihan akak dah mencapai minimum RM100 bagi cabutan bertuah! 🎉';
    } else if (subtotalSen > 0) {
      msg =
        'Tambah ' +
        formatRM(minSen - subtotalSen) +
        ' lagi untuk mencapai minimum pembelian RM100 bagi cabutan bertuah!';
    } else {
      msg =
        'Pilih pakej kegemaran akak. Pembelian minimum RM100 sebulan melayakkan akak dipertimbangkan untuk Cabutan Bertuah 2027!';
    }

    return {
      pct,
      qualified,
      counterText: formatRM(subtotalSen) + ' / ' + formatRM(minSen),
      msg,
    };
  }

  function updateShopProgress() {
    const { subtotalSen } = getCartTotals();
    const info = getProgressCopy(subtotalSen);

    const card = $('#shop-progress-card');
    card.classList.toggle('is-qualified', info.qualified);
    $('#shop-progress-counter').textContent = info.counterText;
    $('#shop-progress-fill').style.width = info.pct.toFixed(1) + '%';
    $('#shop-progress-native').value = Math.min(CAMPAIGN.luckyDraw.minSpendSen, subtotalSen);
    $('#shop-progress-msg').textContent = info.msg;
  }

  function updateStickyCart() {
    const { totalPackages, subtotalSen } = getCartTotals();
    const bar = $('#sticky-cart-bar');
    const shouldShow = state.currentStep === 'shop' && totalPackages > 0;

    bar.hidden = !shouldShow;
    document.body.classList.toggle('has-sticky-cart', shouldShow);

    if (shouldShow) {
      $('#sticky-cart-count').textContent = totalPackages + ' Pakej Dipilih';
      $('#sticky-cart-total').textContent = 'Jumlah ' + formatRM(subtotalSen);
    }
  }

  // =========================================================================
  // 7. STEP 7 & 8 — ORDER SUMMARY & CHECKOUT METHOD SELECTION
  // =========================================================================
  function setCheckoutSubView(subView) {
    state.checkoutSubView = subView;
    $('#checkout-summary-stage').hidden = subView !== 'summary';
    $('#self-checkout-stage').hidden = subView !== 'self';
    $('#demo-confirmation-stage').hidden = subView !== 'confirmation';

    if (subView === 'summary') {
      renderOrderSummary();
      const { subtotalSen, totalPackages } = getCartTotals();
      ANALYTICS.track('order_summary_viewed', { cartValueSen: subtotalSen });
      if (totalPackages > 0) {
        ANALYTICS.track('checkout_method_viewed', { cartValueSen: subtotalSen });
      }
    } else if (subView === 'self') {
      renderSelfCheckoutSummary();
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('checkout_started', {
        cartValueSen: subtotalSen,
        checkoutMethod: 'self_checkout',
      });
    }

    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  function renderOrderSummary() {
    const { items, subtotalSen } = getCartTotals();
    const isEmpty = items.length === 0;

    $('#empty-cart-box').hidden = !isEmpty;
    $('#populated-cart-box').hidden = isEmpty;

    if (isEmpty) return;

    const listEl = $('#summary-items');
    listEl.innerHTML = items
      .map((entry) => {
        const pkg = entry.pkg;
        const shadeText =
          pkg.isFoundation && entry.shades.length > 0
            ? '<p class="summary-item-meta">Warna Foundation: ' +
              (entry.shades.length === 1
                ? entry.shades[0]
                : entry.shades.map((s, i) => 'Unit ' + (i + 1) + ': ' + s).join(', ')) +
              '</p>'
            : '';

        return (
          '<div class="summary-item-card">' +
          '<img class="summary-item-img" src="' +
          pkg.image +
          '" alt="' +
          pkg.imageAlt +
          '" width="112" height="92">' +
          '<div>' +
          '<p class="summary-item-title">' +
          pkg.productName +
          ' – ' +
          pkg.packageName +
          '</p>' +
          '<p class="summary-item-meta">' +
          pkg.contents +
          '</p>' +
          shadeText +
          '<p class="summary-item-meta">Harga pakej: ' +
          formatRM(pkg.priceSen) +
          '</p>' +
          '</div>' +
          '<div class="summary-item-actions">' +
          '<div class="qty-stepper">' +
          '<button type="button" class="qty-btn" data-sum-action="dec" data-pkg-id="' +
          pkg.packageId +
          '" aria-label="Kurangkan kuantiti ' +
          pkg.productName +
          '">−</button>' +
          '<span class="qty-count">' +
          entry.qty +
          '</span>' +
          '<button type="button" class="qty-btn" data-sum-action="inc" data-pkg-id="' +
          pkg.packageId +
          '" aria-label="Tambahkan kuantiti ' +
          pkg.productName +
          '">+</button>' +
          '</div>' +
          '<div class="qty-right">' +
          '<strong class="qty-subtotal">' +
          formatRM(pkg.priceSen * entry.qty) +
          '</strong>' +
          '<button type="button" class="btn-remove-inline" data-sum-action="remove" data-pkg-id="' +
          pkg.packageId +
          '">Buang Produk</button>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    listEl.querySelectorAll('[data-sum-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateCartItem(btn.dataset.pkgId, btn.dataset.sumAction);
      });
    });

    $('#summary-subtotal').textContent = formatRM(subtotalSen);

    const prog = getProgressCopy(subtotalSen);
    $('#summary-ld-counter').textContent = prog.counterText;
    $('#summary-ld-fill').style.width = prog.pct.toFixed(1) + '%';
    $('#summary-ld-msg').textContent = prog.msg;
    $('#summary-ld-fill').style.backgroundColor = prog.qualified
      ? 'var(--success-green)'
      : 'var(--red-primary)';

    // Optional skin condition share checkbox (only shown if user answered greeting)
    $('#wa-share-skin-wrap').hidden = !state.selectedSkinId;
    updateWhatsAppSalesLink();
  }

  function updateWhatsAppSalesLink() {
    const { items, subtotalSen } = getCartTotals();
    const skinObj = CAMPAIGN.copywriting.greeting.skinOptions.find(
      (o) => o.id === state.selectedSkinId
    );
    const msg = WHATSAPP.buildOrderMessage({
      items,
      subtotalSen,
      shareSkinCondition: state.shareSkinInWhatsApp,
      skinConditionLabel: skinObj ? skinObj.label : '',
    });
    $('#btn-choose-wa').href = WHATSAPP.buildUrl(msg);
  }

  // =========================================================================
  // 8. FLOW A — SELF CHECKOUT LOGIC
  // =========================================================================
  function renderPaymentOptions() {
    const container = $('#payment-options');
    container.innerHTML = SHIPPING.paymentMethods
      .map((pm) => {
        const checked = state.selectedPaymentMethod === pm.id;
        return (
          '<label class="payment-option-card' +
          (checked ? ' is-selected' : '') +
          '" for="pm-' +
          pm.id +
          '">' +
          '<input type="radio" id="pm-' +
          pm.id +
          '" name="paymentMethod" value="' +
          pm.id +
          '"' +
          (checked ? ' checked' : '') +
          '>' +
          '<div>' +
          '<span class="payment-option-title">' +
          pm.label +
          '</span>' +
          '<span class="payment-badge">' +
          pm.badge +
          '</span>' +
          '<span class="payment-desc">' +
          pm.description +
          '</span>' +
          '</div>' +
          '</label>'
        );
      })
      .join('');

    container.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        state.selectedPaymentMethod = e.target.value;
        const { subtotalSen } = getCartTotals();
        ANALYTICS.track('payment_method_selected', {
          cartValueSen: subtotalSen,
          checkoutMethod: 'self_checkout',
          paymentMethod: state.selectedPaymentMethod,
        });
        renderPaymentOptions();
        renderSelfCheckoutSummary();
      });
    });
  }

  function renderSelfCheckoutSummary() {
    const { items, subtotalSen } = getCartTotals();
    if (items.length === 0) {
      setCheckoutSubView('summary');
      return;
    }

    const discountSen = 0;
    const shippingSen = SHIPPING.calculateShippingSen(
      state.selectedPaymentMethod,
      state.selectedState
    );
    const finalTotalSen = Math.max(0, subtotalSen - discountSen + shippingSen);

    // Show COD policy box only when COD is selected
    $('#cod-policy-box').hidden = state.selectedPaymentMethod !== 'cod';

    // Mini item list
    $('#co-mini-items').innerHTML = items
      .map((entry) => {
        const shadeNote =
          entry.pkg.isFoundation && entry.shades.length > 0
            ? ' (' + entry.shades.join(', ') + ')'
            : '';
        return (
          '<div class="mini-item-row">' +
          '<span>' +
          entry.qty +
          ' × ' +
          entry.pkg.productName +
          ' – ' +
          entry.pkg.packageName +
          shadeNote +
          '</span>' +
          '<strong>' +
          formatRM(entry.pkg.priceSen * entry.qty) +
          '</strong>' +
          '</div>'
        );
      })
      .join('');

    $('#co-subtotal').textContent = formatRM(subtotalSen);

    let shipLabel = 'Caj Penghantaran';
    if (state.selectedPaymentMethod === 'online') {
      shipLabel = 'Caj Penghantaran (Online — Percuma)';
    } else if (state.selectedPaymentMethod === 'cod') {
      const reg = SHIPPING.getRegionByState(state.selectedState);
      shipLabel =
        reg === 'sabah_sarawak'
          ? 'Caj Penghantaran COD (Sabah & Sarawak)'
          : 'Caj Penghantaran COD (Semenanjung Malaysia)';
    }

    $('#co-shipping-label').textContent = shipLabel;
    $('#co-shipping').textContent = shippingSen === 0 ? 'PERCUMA (RM0.00)' : formatRM(shippingSen);
    $('#co-final-total').textContent = formatRM(finalTotalSen);

    const prog = getProgressCopy(subtotalSen);
    $('#co-luckydraw-note').textContent = '🎁 Cabutan Bertuah 2027: ' + prog.msg;
  }

  function clearFormErrors() {
    document.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
    });
    document.querySelectorAll('.has-error').forEach((el) => {
      el.classList.remove('has-error');
    });
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    clearFormErrors();

    const { items, subtotalSen } = getCartTotals();
    if (items.length === 0) {
      setCheckoutSubView('summary');
      return;
    }

    const formData = {
      fullName: $('#co-name').value,
      phone: $('#co-phone').value,
      address: $('#co-address').value,
      postcode: $('#co-postcode').value,
      city: $('#co-city').value,
      state: $('#co-state').value,
      paymentMethod: state.selectedPaymentMethod,
      codAgreed: $('#co-cod-agree').checked,
    };

    const validation = CHECKOUT.validateForm(formData);
    if (!validation.isValid) {
      let firstErrorInput = null;
      Object.entries(validation.errors).forEach(([field, msg]) => {
        const errEl = $('#err-' + field);
        if (errEl) errEl.textContent = msg;
        const inputEl = document.querySelector('[name="' + field + '"]');
        if (inputEl) {
          inputEl.classList.add('has-error');
          if (!firstErrorInput) firstErrorInput = inputEl;
        }
      });
      if (firstErrorInput) firstErrorInput.focus();
      return;
    }

    const discountSen = 0;
    const shippingSen = SHIPPING.calculateShippingSen(formData.paymentMethod, formData.state);
    const finalTotalSen = subtotalSen - discountSen + shippingSen;

    // Track order_submitted (NEVER order_completed in frontend mockup)
    ANALYTICS.track('order_submitted', {
      cartValueSen: subtotalSen,
      checkoutMethod: 'self_checkout',
      paymentMethod: formData.paymentMethod,
    });

    const payload = CHECKOUT.buildIntegrationPayload({
      items,
      subtotalSen,
      discountSen,
      shippingSen,
      finalTotalSen,
      formData,
    });

    const payLabel =
      formData.paymentMethod === 'online'
        ? 'Pembayaran Online (Percuma Penghantaran)'
        : 'Cash On Delivery (COD)';

    $('#confirm-details').innerHTML =
      '<div><strong>No. Rujukan Simulasi:</strong> ' +
      payload.demoReference +
      '</div>' +
      '<div><strong>Kaedah Pembayaran:</strong> ' +
      payLabel +
      '</div>' +
      '<div><strong>Negeri Penghantaran:</strong> ' +
      formData.state +
      '</div>' +
      '<div><strong>Subtotal Produk:</strong> ' +
      formatRM(subtotalSen) +
      '</div>' +
      '<div><strong>Caj Penghantaran:</strong> ' +
      (shippingSen === 0 ? 'PERCUMA (RM0.00)' : formatRM(shippingSen)) +
      '</div>' +
      '<div><strong>Jumlah Akhir Simulasi:</strong> ' +
      formatRM(finalTotalSen) +
      '</div>';

    $('#confirm-payload-json').textContent = JSON.stringify(payload, null, 2);
    setCheckoutSubView('confirmation');
  }

  // =========================================================================
  // 9. BIND GLOBAL EVENTS
  // =========================================================================
  function bindEvents() {
    $('#btn-brand-home').addEventListener('click', () => goToStep('greeting'));

    // Skip Engagement buttons
    const handleSkip = () => {
      ANALYTICS.track('engagement_skipped');
      goToStep('shop');
    };
    $('#btn-skip-promo').addEventListener('click', handleSkip);
    $('#btn-skip-inline').addEventListener('click', handleSkip);

    // Greeting -> Surprise
    $('#btn-to-surprise').addEventListener('click', () => goToStep('surprise'));

    // Surprise -> Lucky Draw
    $('#btn-open-gift').addEventListener('click', handleOpenGift);
    $('#gift-box-btn').addEventListener('click', handleOpenGift);

    // Lucky Draw -> Shop
    $('#btn-want-to-win').addEventListener('click', () => {
      ANALYTICS.track('lucky_draw_cta_clicked');
      goToStep('shop');
    });

    // Back links
    document.querySelectorAll('[data-go-step]').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(btn.dataset.goStep));
    });

    // Sticky Cart -> Order Summary (NOT WhatsApp!)
    $('#btn-proceed-summary').addEventListener('click', () => {
      goToStep('checkout', { subView: 'summary' });
    });

    // Order Summary buttons
    $('#btn-add-more-products').addEventListener('click', () => goToStep('shop'));
    $('#btn-edit-selection').addEventListener('click', () => goToStep('shop'));
    $('#btn-empty-back-shop').addEventListener('click', () => goToStep('shop'));

    // Optional skin condition share checkbox
    $('#chk-share-skin').addEventListener('change', (e) => {
      state.shareSkinInWhatsApp = e.target.checked;
      updateWhatsAppSalesLink();
    });

    // Checkout Method A: Order Sendiri
    $('#btn-choose-self').addEventListener('click', () => {
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('self_checkout_clicked', {
        cartValueSen: subtotalSen,
        checkoutMethod: 'self_checkout',
      });
      setCheckoutSubView('self');
    });

    // Checkout Method B: Chat Team Sales (never recorded as completed sale!)
    $('#btn-choose-wa').addEventListener('click', () => {
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('whatsapp_sales_clicked', {
        cartValueSen: subtotalSen,
        checkoutMethod: 'whatsapp_sales',
      });
    });

    // WhatsApp Enquiry buttons (without purchase)
    const trackEnquiry = () => {
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('whatsapp_enquiry_clicked', { cartValueSen: subtotalSen });
    };
    $('#floating-wa').addEventListener('click', trackEnquiry);
    $('#btn-ask-lin-first').addEventListener('click', trackEnquiry);

    // Self Checkout Back & State Change & Submit
    $('#btn-back-to-summary').addEventListener('click', () => {
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('checkout_abandoned', {
        cartValueSen: subtotalSen,
        checkoutMethod: 'self_checkout',
        paymentMethod: state.selectedPaymentMethod,
      });
      setCheckoutSubView('summary');
    });

    $('#co-state').addEventListener('change', (e) => {
      state.selectedState = e.target.value;
      renderSelfCheckoutSummary();
    });

    $('#self-checkout-form').addEventListener('submit', handleCheckoutSubmit);

    // Demo Confirmation Actions
    $('#btn-demo-back-shop').addEventListener('click', () => goToStep('shop'));
    $('#btn-demo-restart').addEventListener('click', () => {
      sessionStorage.removeItem(CART_STORAGE_KEY);
      sessionStorage.removeItem(SKIN_STORAGE_KEY);
      window.location.reload();
    });
  }

  // Boot Application
  initCart();
  hydrateStaticContent();
  renderSkinChoices();
  bindEvents();
  ANALYTICS.track('landing_page_view');
  goToStep('greeting', { skipScroll: true });
})();
