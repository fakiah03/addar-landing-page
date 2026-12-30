/**
 * ==========================================================================
 * ADDAR BEAUTY NEW YEAR 2027 — Boutique Interactive Controller (js/app.js)
 * ==========================================================================
 * 7-Step Progressive Disclosure Flow:
 *   greeting -> skincheck -> surprise -> luckydraw -> shop -> checkout (summary/self/confirmation)
 * Supports browser Back navigation (history.pushState / popstate),
 * cart persistence, double-tap protection, integer-sen math, and local analytics.
 */

(function () {
  'use strict';

  const CAMPAIGN = window.ADDAR_CAMPAIGN;
  const PRODUCTS = window.ADDAR_PRODUCTS;
  const SHIPPING = window.ADDAR_SHIPPING;
  const WHATSAPP = window.ADDAR_WHATSAPP;
  const ANALYTICS = window.AddarAnalytics;
  const CHECKOUT = window.AddarCheckout;

  const CART_KEY = 'addar_2027_cart_v3';
  const SKIN_KEY = 'addar_2027_skin_v3';
  const WELLBEING_KEY = 'addar_2027_wellbeing_v3';

  const state = {
    currentStep: 'greeting',
    checkoutSubView: 'summary', // 'summary' | 'self' | 'confirmation'
    selectedWellbeingId: sessionStorage.getItem(WELLBEING_KEY) || null,
    selectedSkinId: sessionStorage.getItem(SKIN_KEY) || null,
    activeCategory: 'semua',
    cart: {},
    thresholdReachedLogged: false,
    selectedPaymentMethod: 'online',
    selectedState: '',
    shareSkinInWhatsApp: false,
    lastCartActionAt: 0,
  };

  const $ = (sel) => document.querySelector(sel);
  const formatRM = (sen) => 'RM' + (sen / 100).toFixed(2);
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. CART INITIALIZATION & PERSISTENCE
  // =========================================================================
  function initCart() {
    let saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(CART_KEY) || '{}');
    } catch (_) {
      saved = {};
    }

    PRODUCTS.packages.forEach((pkg) => {
      const existing = saved[pkg.packageId];
      const qty = existing && Number.isInteger(existing.qty) && existing.qty >= 0 ? existing.qty : 0;
      const units = pkg.isFoundation ? Math.max(1, qty) * pkg.foundationUnitsPerPack : 0;
      const shades = [];
      if (pkg.isFoundation) {
        for (let i = 0; i < units; i++) {
          const prev = existing && Array.isArray(existing.shades) ? existing.shades[i] : null;
          shades.push(prev === 'MEDIUM' ? 'MEDIUM' : 'LIGHT');
        }
      }
      state.cart[pkg.packageId] = { qty, shades };
    });
  }

  function saveCart() {
    try {
      sessionStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch (_) {
      // Ignore storage quota issues
    }
  }

  function syncFoundationShades(pkg) {
    if (!pkg.isFoundation) return;
    const entry = state.cart[pkg.packageId];
    const target = Math.max(1, entry.qty) * pkg.foundationUnitsPerPack;
    while (entry.shades.length < target) entry.shades.push('LIGHT');
    if (entry.shades.length > target) entry.shades.length = target;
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
    const totalPackages = items.reduce((s, i) => s + i.qty, 0);
    const subtotalSen = items.reduce((s, i) => s + i.pkg.priceSen * i.qty, 0);
    return { items, totalPackages, subtotalSen };
  }

  // =========================================================================
  // 2. HYDRATE STATIC CONTENT FROM CONFIG
  // =========================================================================
  function hydrateContent() {
    $('#header-logo').src = CAMPAIGN.brand.logoImageUrl;
    $('#btn-skip-promo').textContent = CAMPAIGN.copywriting.skipButton;

    const enquiryUrl = WHATSAPP.buildEnquiryUrl();
    $('#floating-wa').href = enquiryUrl;
    $('#btn-ask-lin-first').href = enquiryUrl;
    $('#footer-wa-num').textContent = WHATSAPP.displayNumber;

    // Step 1
    const s1 = CAMPAIGN.copywriting.step1;
    $('#s1-label').textContent = s1.label;
    $('#s1-headline').textContent = s1.headline;
    $('#s1-portrait').src = CAMPAIGN.brand.kakLinPortrait;
    $('#s1-consultant-name').textContent = CAMPAIGN.brand.kakLinName;
    $('#s1-consultant-title').textContent = CAMPAIGN.brand.kakLinTitle;
    $('#s1-short-msg').textContent = s1.shortMessage;
    $('#btn-to-skincheck').textContent = s1.continueBtn + ' →';
    $('#s1-expand-title').textContent = s1.expandableTitle;
    $('#s1-full-copy').innerHTML = s1.fullAppreciationParagraphs
      .map((p) => '<p>' + p + '</p>')
      .join('');

    // Step 2
    const s2 = CAMPAIGN.copywriting.step2;
    $('#s2-question').textContent = s2.question;
    $('#s2-supporting').textContent = s2.supporting;
    $('#s2-bridge-text').textContent = s2.surpriseBridge;
    $('#btn-to-surprise').textContent = s2.continueBtn;

    // Step 3
    const s3 = CAMPAIGN.copywriting.step3;
    $('#s3-label').textContent = s3.label;
    $('#s3-headline').textContent = s3.headline;
    $('#s3-message').textContent = s3.message;
    $('#s3-gift-img').src = CAMPAIGN.brand.giftBoxImage;
    $('#btn-open-gift').textContent = s3.buttonText;
    $('#s3-tap-hint').textContent = s3.tapHint;

    // Step 4 — Cabutan Bertuah (No empty placeholders!)
    const ld = CAMPAIGN.luckyDraw;
    $('#s4-title').textContent = ld.title;
    $('#s4-supporting').textContent = CAMPAIGN.copywriting.step4.supporting;
    $('#s4-ticket-amount').textContent = ld.ticketAmount;
    $('#s4-ticket-unit').textContent = ld.ticketUnit;
    $('#s4-ticket-caption').textContent = ld.ticketCaption;
    $('#s4-steps').innerHTML = ld.howToJoinSteps.map((st) => '<li>' + st + '</li>').join('');
    $('#s4-disclaimer').textContent = ld.verificationDisclaimer;
    $('#btn-want-to-win').textContent = CAMPAIGN.copywriting.step4.buttonText;

    // Gracefully show official poster/prize ONLY if URLs exist
    const mediaImages = [];
    if (ld.posterImageUrl) {
      mediaImages.push('<img src="' + ld.posterImageUrl + '" alt="Poster Rasmi Cabutan Bertuah ADDAR 2027" loading="lazy">');
    }
    if (ld.prizeImageUrl) {
      mediaImages.push('<img src="' + ld.prizeImageUrl + '" alt="Hadiah Cabutan Bertuah ADDAR 2027" loading="lazy">');
    }
    const mediaWrap = $('#s4-official-media');
    if (mediaImages.length > 0) {
      mediaWrap.innerHTML = mediaImages.join('');
      mediaWrap.hidden = false;
    } else {
      mediaWrap.hidden = true;
    }

    $('#s4-terms-list').innerHTML = ld.termsAccordion
      .map(
        (acc) =>
          '<details>' +
          '<summary>' +
          acc.title +
          '</summary>' +
          '<div class="terms-body"><ul>' +
          acc.points.map((pt) => '<li>' + pt + '</li>').join('') +
          '</ul></div>' +
          '</details>'
      )
      .join('');

    // Step 5
    const s5 = CAMPAIGN.copywriting.step5;
    $('#s5-headline').textContent = s5.headline;
    $('#s5-supporting').textContent = s5.supporting;
    $('#s5-ask-lin-label').textContent = s5.askLinButton;
    $('#s5-sample-note').textContent = s5.sampleNote;

    // Step 6 & 7
    const s6 = CAMPAIGN.copywriting.step6;
    $('#s6-headline').textContent = s6.headline;
    $('#empty-cart-title').textContent = s6.emptyTitle;
    $('#empty-cart-desc').textContent = s6.emptyDesc;
    $('#btn-empty-back-shop').textContent = s6.emptyCta;

    const s7 = CAMPAIGN.copywriting.step7;
    $('#s7-headline').textContent = s7.headline;
    $('#s7-supporting').textContent = s7.supporting;
    $('#opt-a-title').textContent = s7.optionA.title;
    $('#opt-a-desc').textContent = s7.optionA.description;
    $('#btn-choose-self').textContent = s7.optionA.buttonText;
    $('#opt-b-title').textContent = s7.optionB.title;
    $('#opt-b-desc').textContent = s7.optionB.description;
    $('#btn-choose-wa').textContent = s7.optionB.buttonText;

    // Self-checkout states & COD policy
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

  // =========================================================================
  // 3. NAVIGATION + BROWSER BACK BUTTON SUPPORT
  // =========================================================================
  function goToStep(stepId, options) {
    const opts = options || {};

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
    const subView = opts.subView || 'summary';

    document.querySelectorAll('.step-view').forEach((sec) => {
      sec.hidden = sec.dataset.step !== stepId;
    });

    // Hide unnecessary header button during shop & checkout
    $('#btn-skip-promo').hidden = stepId === 'shop' || stepId === 'checkout';

    if (stepId === 'luckydraw') {
      ANALYTICS.track('lucky_draw_viewed');
    } else if (stepId === 'shop') {
      renderCategoryPills();
      renderProducts();
      updateShopTracker();
      ANALYTICS.track('product_viewed', { category: state.activeCategory });
    } else if (stepId === 'checkout') {
      setCheckoutSubView(subView, { skipHistory: true });
    }

    updateStickyCart();

    if (!opts.skipHistory && window.history && window.history.pushState) {
      window.history.pushState({ step: stepId, subView }, '', '#' + stepId);
    }

    if (!opts.skipScroll) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      $('#main-content').focus({ preventScroll: true });
    }
  }

  window.addEventListener('popstate', (event) => {
    const data = event.state;
    if (data && data.step) {
      goToStep(data.step, { subView: data.subView, skipHistory: true });
    } else {
      goToStep('greeting', { skipHistory: true });
    }
  });

  // =========================================================================
  // 4. STEP 1 — WELLBEING GREETING BUTTONS
  // =========================================================================
  function renderWellbeingButtons() {
    const container = $('#wellbeing-actions');
    container.innerHTML = CAMPAIGN.copywriting.step1.wellbeingOptions
      .map((opt) => {
        const selected = state.selectedWellbeingId === opt.id;
        const cls = opt.variant === 'primary' ? 'btn-primary' : 'btn-blush';
        return (
          '<button type="button" class="' +
          cls +
          ' wellbeing-btn' +
          (selected ? ' is-selected' : '') +
          '" data-wellbeing-id="' +
          opt.id +
          '" aria-pressed="' +
          selected +
          '">' +
          opt.label +
          '</button>'
        );
      })
      .join('');

    container.querySelectorAll('.wellbeing-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleWellbeingSelect(btn.dataset.wellbeingId));
    });
  }

  function handleWellbeingSelect(id) {
    state.selectedWellbeingId = id;
    sessionStorage.setItem(WELLBEING_KEY, id);
    ANALYTICS.track('greeting_answered');
    renderWellbeingButtons();

    const opt = CAMPAIGN.copywriting.step1.wellbeingOptions.find((o) => o.id === id);
    if (opt) {
      $('#s1-reply-text').textContent = opt.reply;
      const box = $('#s1-reply-box');
      box.hidden = false;
      box.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }

  // =========================================================================
  // 5. STEP 2 — SKIN CHECK CARDS
  // =========================================================================
  function renderSkinCards() {
    const container = $('#skin-cards');
    container.innerHTML = CAMPAIGN.copywriting.step2.skinOptions
      .map((opt) => {
        const selected = state.selectedSkinId === opt.id;
        return (
          '<button type="button" class="skin-option-card' +
          (selected ? ' is-selected' : '') +
          '" data-skin-id="' +
          opt.id +
          '" aria-pressed="' +
          selected +
          '">' +
          '<span class="skin-emoji" aria-hidden="true">' +
          opt.emoji +
          '</span>' +
          '<span class="skin-label">' +
          opt.label +
          '</span>' +
          '<span class="skin-dot" aria-hidden="true">✓</span>' +
          '</button>'
        );
      })
      .join('');

    container.querySelectorAll('.skin-option-card').forEach((btn) => {
      btn.addEventListener('click', () => handleSkinSelect(btn.dataset.skinId));
    });
  }

  function handleSkinSelect(id) {
    state.selectedSkinId = id;
    sessionStorage.setItem(SKIN_KEY, id);
    // Privacy rule: Do NOT send skin condition answer to analytics!
    ANALYTICS.track('greeting_answered');
    renderSkinCards();

    const opt = CAMPAIGN.copywriting.step2.skinOptions.find((o) => o.id === id);
    if (opt) {
      $('#s2-reply-text').textContent = opt.reply;
      const box = $('#s2-reply-box');
      box.hidden = false;
      box.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }

  // =========================================================================
  // 6. STEP 3 — GIFT BOX OPENING & SHORT GOLD CONFETTI
  // =========================================================================
  function triggerGoldConfetti() {
    if (prefersReducedMotion()) return;
    const layer = $('#confetti-layer');
    const colors = ['#C9A45C', '#F5E7C8', '#A60D24', '#DFC07A', '#FFF0F1'];
    for (let i = 0; i < 32; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = Math.random() * 94 + 3 + '%';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.25).toFixed(2) + 's';
      p.style.setProperty('--dur', (1.3 + Math.random() * 0.7).toFixed(2) + 's');
      p.style.setProperty('--drift', (Math.random() * 80 - 40).toFixed(0) + 'px');
      layer.appendChild(p);
      setTimeout(() => p.remove(), 2200);
    }
  }

  function handleOpenGift() {
    ANALYTICS.track('gift_opened');
    const trigger = $('#gift-trigger');
    trigger.classList.add('is-opening');
    triggerGoldConfetti();
    setTimeout(
      () => {
        trigger.classList.remove('is-opening');
        goToStep('luckydraw');
      },
      prefersReducedMotion() ? 60 : 440
    );
  }

  // =========================================================================
  // 7. STEP 5 — COMPACT PILLS, PRODUCTS, TRACKER & ELEVATED STICKY CART
  // =========================================================================
  function renderCategoryPills() {
    const ordered = [
      { id: 'semua', label: 'Semua' },
      ...PRODUCTS.categories.filter((c) => c.id !== 'semua'),
    ];
    const bar = $('#category-pills');
    bar.innerHTML = ordered
      .map((cat) => {
        const active = state.activeCategory === cat.id;
        return (
          '<button type="button" class="cat-pill' +
          (active ? ' is-active' : '') +
          '" data-cat-id="' +
          cat.id +
          '" aria-pressed="' +
          active +
          '">' +
          cat.label +
          '</button>'
        );
      })
      .join('');

    bar.querySelectorAll('.cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.catId;
        ANALYTICS.track('product_category_selected', { category: state.activeCategory });
        renderCategoryPills();
        renderProducts();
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

  function formatFreeGiftTag(pkg) {
    if (!pkg.freeGifts || pkg.freeGifts.length === 0) return '';
    const match = pkg.freeGifts[0].match(/(\d+)\s*unit/i);
    const label = match ? 'PERCUMA ' + match[1] + ' UNIT' : 'PERCUMA';
    return '<span class="promo-gift-tag">🎁 ' + label + '</span>';
  }

  function renderProducts() {
    const list = getFilteredPackages();
    const grid = $('#products-grid');

    grid.innerHTML = list
      .map((pkg) => {
        const entry = state.cart[pkg.packageId];
        const qty = entry.qty;
        const isSelected = qty > 0;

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
              '<div class="shade-row">' +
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
            '<div class="shades-panel">' +
            '<p class="shades-heading">Warna Foundation Green Tea:</p>' +
            rows.join('') +
            '</div>';
        }

        const controlsHtml = isSelected
          ? '<div class="qty-bar">' +
            '<div class="qty-stepper">' +
            '<button type="button" class="qty-btn" data-cart-action="dec" data-pkg-id="' +
            pkg.packageId +
            '" aria-label="Kurangkan kuantiti ' +
            pkg.productName +
            '">−</button>' +
            '<span class="qty-num">' +
            qty +
            '</span>' +
            '<button type="button" class="qty-btn" data-cart-action="inc" data-pkg-id="' +
            pkg.packageId +
            '" aria-label="Tambahkan kuantiti ' +
            pkg.productName +
            '">+</button>' +
            '</div>' +
            '<div class="qty-right">' +
            '<span class="qty-sub">' +
            formatRM(pkg.priceSen * qty) +
            '</span>' +
            '<button type="button" class="btn-remove-sm" data-cart-action="remove" data-pkg-id="' +
            pkg.packageId +
            '">Buang</button>' +
            '</div>' +
            '</div>'
          : '<button type="button" class="btn-primary btn-full" data-cart-action="add" data-pkg-id="' +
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
          '<span class="pkg-pill">' +
          pkg.packageName.toUpperCase() +
          '</span>' +
          (isSelected ? '<span class="selected-badge">✓ Dipilih</span>' : '') +
          '</div>' +
          '<div class="product-body">' +
          '<h3 class="product-name">' +
          pkg.productName +
          '</h3>' +
          '<p class="product-contents">' +
          pkg.contents +
          '</p>' +
          formatFreeGiftTag(pkg) +
          shadesHtml +
          '<div class="product-price-line">' +
          '<span class="supporting-text">Harga Promosi</span>' +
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

    grid.querySelectorAll('.shade-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const pkgId = e.target.dataset.pkgId;
        const unitIdx = Number(e.target.dataset.unitIdx);
        state.cart[pkgId].shades[unitIdx] = e.target.value;
        saveCart();
      });
    });

    grid.querySelectorAll('[data-cart-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateCartItem(btn.dataset.pkgId, btn.dataset.cartAction);
      });
    });
  }

  function updateCartItem(packageId, action) {
    // Prevent accidental duplicate taps within 180ms
    const now = Date.now();
    if (now - state.lastCartActionAt < 180) return;
    state.lastCartActionAt = now;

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

    if (subtotalSen >= CAMPAIGN.luckyDraw.minSpendSen && !state.thresholdReachedLogged) {
      state.thresholdReachedLogged = true;
      ANALYTICS.track('lucky_draw_threshold_reached', { cartValueSen: subtotalSen });
    } else if (subtotalSen < CAMPAIGN.luckyDraw.minSpendSen) {
      state.thresholdReachedLogged = false;
    }

    if (state.currentStep === 'shop') {
      renderProducts();
      updateShopTracker();
    } else if (state.currentStep === 'checkout') {
      renderOrderSummary();
    }

    updateStickyCart();
  }

  function getEligibilityCopy(subtotalSen) {
    const minSen = CAMPAIGN.luckyDraw.minSpendSen;
    const pct = Math.min(100, (subtotalSen / minSen) * 100);
    const qualified = subtotalSen >= minSen;

    let msg;
    if (qualified) {
      msg = 'Alhamdulillah! Jumlah pilihan akak dah mencapai RM100.';
    } else if (subtotalSen > 0) {
      msg = 'Tambah ' + formatRM(minSen - subtotalSen) + ' lagi untuk mencapai minimum RM100.';
    } else {
      msg = 'Pilih pakej kegemaran akak untuk melihat peluang Cabutan Bertuah RM100.';
    }

    return {
      pct,
      qualified,
      counterText: formatRM(subtotalSen) + ' / ' + formatRM(minSen),
      msg,
    };
  }

  function updateShopTracker() {
    const { subtotalSen } = getCartTotals();
    const info = getEligibilityCopy(subtotalSen);
    const card = $('#shop-tracker');
    card.classList.toggle('is-qualified', info.qualified);
    $('#tracker-amount').textContent = info.counterText;
    $('#tracker-fill').style.width = info.pct.toFixed(1) + '%';
    $('#tracker-native').value = Math.min(CAMPAIGN.luckyDraw.minSpendSen, subtotalSen);
    $('#tracker-msg').textContent = info.msg;
  }

  function updateStickyCart() {
    const { totalPackages, subtotalSen } = getCartTotals();
    const bar = $('#sticky-cart-bar');
    const shouldShow = state.currentStep === 'shop' && totalPackages > 0;

    bar.hidden = !shouldShow;
    document.body.classList.toggle('has-sticky-cart', shouldShow);

    if (shouldShow) {
      $('#sticky-cart-count').textContent = totalPackages + ' Pakej Dipilih';
      $('#sticky-cart-total').textContent = formatRM(subtotalSen);
    }
  }

  // =========================================================================
  // 8. STEP 6 & 7 — ORDER SUMMARY, CHECKOUT CHOICE & SELF-CHECKOUT
  // =========================================================================
  function setCheckoutSubView(subView, options) {
    const opts = options || {};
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

    if (!opts.skipHistory && window.history && window.history.pushState) {
      window.history.pushState({ step: 'checkout', subView }, '', '#checkout-' + subView);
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
        const shadeLine =
          pkg.isFoundation && entry.shades.length > 0
            ? '<p class="summary-item-sub">Warna: ' +
              (entry.shades.length === 1
                ? entry.shades[0]
                : entry.shades.map((s, i) => 'Unit ' + (i + 1) + ': ' + s).join(', ')) +
              '</p>'
            : '';

        return (
          '<div class="summary-card">' +
          '<img class="summary-thumb" src="' +
          pkg.image +
          '" alt="' +
          pkg.imageAlt +
          '" width="80" height="80">' +
          '<div>' +
          '<p class="summary-item-name">' +
          pkg.productName +
          ' – ' +
          pkg.packageName +
          '</p>' +
          '<p class="summary-item-sub">' +
          pkg.contents +
          '</p>' +
          shadeLine +
          '</div>' +
          '<div class="summary-item-footer">' +
          '<div class="qty-stepper">' +
          '<button type="button" class="qty-btn" data-sum-action="dec" data-pkg-id="' +
          pkg.packageId +
          '" aria-label="Kurangkan kuantiti ' +
          pkg.productName +
          '">−</button>' +
          '<span class="qty-num">' +
          entry.qty +
          '</span>' +
          '<button type="button" class="qty-btn" data-sum-action="inc" data-pkg-id="' +
          pkg.packageId +
          '" aria-label="Tambahkan kuantiti ' +
          pkg.productName +
          '">+</button>' +
          '</div>' +
          '<div class="qty-right">' +
          '<strong class="qty-sub">' +
          formatRM(pkg.priceSen * entry.qty) +
          '</strong>' +
          '<button type="button" class="btn-remove-sm" data-sum-action="remove" data-pkg-id="' +
          pkg.packageId +
          '">Buang</button>' +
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

    const prog = getEligibilityCopy(subtotalSen);
    $('#summary-ld-counter').textContent = prog.counterText;
    $('#summary-ld-fill').style.width = prog.pct.toFixed(1) + '%';
    $('#summary-ld-fill').style.background = prog.qualified
      ? 'var(--success)'
      : 'linear-gradient(90deg, var(--burgundy) 0%, var(--gold) 100%)';
    $('#summary-ld-msg').textContent = prog.msg;

    $('#wa-share-skin-wrap').hidden = !state.selectedSkinId;
    updateWhatsAppSalesLink();
  }

  function updateWhatsAppSalesLink() {
    const { items, subtotalSen } = getCartTotals();
    const skinObj = CAMPAIGN.copywriting.step2.skinOptions.find(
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

  function renderPaymentOptions() {
    const container = $('#payment-options');
    container.innerHTML = SHIPPING.paymentMethods
      .map((pm) => {
        const checked = state.selectedPaymentMethod === pm.id;
        return (
          '<label class="payment-card' +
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
          '<span class="payment-title">' +
          pm.label +
          '</span>' +
          '<span class="payment-pill">' +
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

    const shippingSen = SHIPPING.calculateShippingSen(
      state.selectedPaymentMethod,
      state.selectedState
    );
    const finalTotalSen = subtotalSen + shippingSen;

    $('#cod-policy-box').hidden = state.selectedPaymentMethod !== 'cod';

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

    const prog = getEligibilityCopy(subtotalSen);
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
      let firstError = null;
      Object.entries(validation.errors).forEach(([field, msg]) => {
        const errEl = $('#err-' + field);
        if (errEl) errEl.textContent = msg;
        const inputEl = document.querySelector('[name="' + field + '"]');
        if (inputEl) {
          inputEl.classList.add('has-error');
          if (!firstError) firstError = inputEl;
        }
      });
      if (firstError) firstError.focus();
      return;
    }

    const shippingSen = SHIPPING.calculateShippingSen(formData.paymentMethod, formData.state);
    const finalTotalSen = subtotalSen + shippingSen;

    ANALYTICS.track('order_submitted', {
      cartValueSen: subtotalSen,
      checkoutMethod: 'self_checkout',
      paymentMethod: formData.paymentMethod,
    });

    const payload = CHECKOUT.buildIntegrationPayload({
      items,
      subtotalSen,
      discountSen: 0,
      shippingSen,
      finalTotalSen,
      formData,
    });

    const payLabel =
      formData.paymentMethod === 'online'
        ? 'Pembayaran Online (Percuma Penghantaran)'
        : 'Cash On Delivery (COD)';

    $('#confirm-details').innerHTML =
      '<div><strong>No. Rujukan Demo:</strong> ' +
      payload.demoReference +
      '</div>' +
      '<div><strong>Kaedah Pembayaran:</strong> ' +
      payLabel +
      '</div>' +
      '<div><strong>Negeri:</strong> ' +
      formData.state +
      '</div>' +
      '<div><strong>Subtotal:</strong> ' +
      formatRM(subtotalSen) +
      '</div>' +
      '<div><strong>Caj Penghantaran:</strong> ' +
      (shippingSen === 0 ? 'PERCUMA (RM0.00)' : formatRM(shippingSen)) +
      '</div>' +
      '<div><strong>Jumlah Keseluruhan:</strong> ' +
      formatRM(finalTotalSen) +
      '</div>';

    $('#confirm-payload-json').textContent = JSON.stringify(payload, null, 2);
    setCheckoutSubView('confirmation');
  }

  // =========================================================================
  // 9. BIND EVENTS & BOOT
  // =========================================================================
  function bindEvents() {
    $('#btn-brand-home').addEventListener('click', () => goToStep('greeting'));

    $('#btn-skip-promo').addEventListener('click', () => {
      ANALYTICS.track('engagement_skipped');
      goToStep('shop');
    });

    $('#btn-to-skincheck').addEventListener('click', () => goToStep('skincheck'));
    $('#btn-to-surprise').addEventListener('click', () => goToStep('surprise'));

    $('#btn-open-gift').addEventListener('click', handleOpenGift);
    $('#gift-trigger').addEventListener('click', handleOpenGift);

    $('#btn-want-to-win').addEventListener('click', () => {
      ANALYTICS.track('lucky_draw_cta_clicked');
      goToStep('shop');
    });

    document.querySelectorAll('[data-go-step]').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(btn.dataset.goStep));
    });

    $('#btn-proceed-summary').addEventListener('click', () => {
      goToStep('checkout', { subView: 'summary' });
    });

    $('#btn-add-more-products').addEventListener('click', () => goToStep('shop'));
    $('#btn-edit-selection').addEventListener('click', () => goToStep('shop'));
    $('#btn-empty-back-shop').addEventListener('click', () => goToStep('shop'));

    $('#chk-share-skin').addEventListener('change', (e) => {
      state.shareSkinInWhatsApp = e.target.checked;
      updateWhatsAppSalesLink();
    });

    $('#btn-choose-self').addEventListener('click', () => {
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('self_checkout_clicked', {
        cartValueSen: subtotalSen,
        checkoutMethod: 'self_checkout',
      });
      setCheckoutSubView('self');
    });

    $('#btn-choose-wa').addEventListener('click', () => {
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('whatsapp_sales_clicked', {
        cartValueSen: subtotalSen,
        checkoutMethod: 'whatsapp_sales',
      });
    });

    const trackEnquiry = () => {
      const { subtotalSen } = getCartTotals();
      ANALYTICS.track('whatsapp_enquiry_clicked', { cartValueSen: subtotalSen });
    };
    $('#floating-wa').addEventListener('click', trackEnquiry);
    $('#btn-ask-lin-first').addEventListener('click', trackEnquiry);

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

    $('#btn-demo-back-shop').addEventListener('click', () => goToStep('shop'));
    $('#btn-demo-restart').addEventListener('click', () => {
      sessionStorage.removeItem(CART_KEY);
      sessionStorage.removeItem(SKIN_KEY);
      sessionStorage.removeItem(WELLBEING_KEY);
      window.location.href = window.location.pathname;
    });
  }

  initCart();
  hydrateContent();
  renderWellbeingButtons();
  renderSkinCards();
  bindEvents();

  if (window.history && window.history.replaceState) {
    window.history.replaceState({ step: 'greeting', subView: 'summary' }, '', '#greeting');
  }
  ANALYTICS.track('landing_page_view');
  goToStep('greeting', { skipScroll: true, skipHistory: true });
})();
