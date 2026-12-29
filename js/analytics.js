/**
 * ==========================================================================
 * ADDAR BEAUTY — Analytics & Customer Journey Event Handler (js/analytics.js)
 * ==========================================================================
 * Mod Mockup: Merekod event secara lokal (window.AddarAnalytics.getEvents())
 * dan konsol debug sahaja. Tiada sambungan database sebenar.
 *
 * PRIVASI & INTEGRITI DATA:
 * - TIDAK menghantar atau menyimpan data peribadi (nama, telefon, alamat).
 * - TIDAK menyimpan jawapan masalah kulit dalam analytics.
 * - TIDAK merekod klik WhatsApp sebagai jualan.
 * - TIDAK merekod klik checkout sebagai order_completed.
 */

(function () {
  'use strict';

  const SESSION_ID_KEY = 'addar_anon_session_id';

  const ALLOWED_EVENTS = new Set([
    'landing_page_view',
    'greeting_answered',
    'engagement_skipped',
    'gift_opened',
    'lucky_draw_viewed',
    'lucky_draw_cta_clicked',
    'product_category_selected',
    'product_viewed',
    'product_selected',
    'add_to_cart',
    'remove_from_cart',
    'quantity_updated',
    'lucky_draw_threshold_reached',
    'order_summary_viewed',
    'checkout_method_viewed',
    'self_checkout_clicked',
    'whatsapp_sales_clicked',
    'whatsapp_enquiry_clicked',
    'checkout_started',
    'payment_method_selected',
    'checkout_abandoned',
    'order_submitted',
    'order_completed',
  ]);

  function getAnonymousSessionId() {
    let id = sessionStorage.getItem(SESSION_ID_KEY);
    if (!id) {
      id = 'anon_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
      sessionStorage.setItem(SESSION_ID_KEY, id);
    }
    return id;
  }

  function getTrafficContext() {
    const params = new URLSearchParams(window.location.search);
    const utm = {
      utm_source: params.get('utm_source') || null,
      utm_medium: params.get('utm_medium') || null,
      utm_campaign: params.get('utm_campaign') || null,
      utm_content: params.get('utm_content') || null,
    };
    const trafficSource =
      utm.utm_source || (document.referrer ? 'referral' : 'whatsapp_blast_direct');

    return { trafficSource, utm };
  }

  const eventLog = [];
  const traffic = getTrafficContext();

  function track(eventName, payload) {
    if (!ALLOWED_EVENTS.has(eventName)) return null;

    const safePayload = payload || {};
    // Strip sebarang medan sensitif sekiranya tersalah hantar
    const sanitized = {
      product_id: safePayload.productId || null,
      package_id: safePayload.packageId || null,
      category: safePayload.category || null,
      quantity: typeof safePayload.quantity === 'number' ? safePayload.quantity : null,
      cart_value_sen: typeof safePayload.cartValueSen === 'number' ? safePayload.cartValueSen : null,
      checkout_method: safePayload.checkoutMethod || null,
      payment_method: safePayload.paymentMethod || null,
    };

    const record = {
      event: eventName,
      anonymous_session_id: getAnonymousSessionId(),
      campaign_code: (window.ADDAR_CAMPAIGN && window.ADDAR_CAMPAIGN.campaignCode) || 'ADDAR-NY-2027',
      timestamp: new Date().toISOString(),
      traffic_source: traffic.trafficSource,
      utm: traffic.utm,
      ...sanitized,
    };

    eventLog.push(record);
    return record;
  }

  window.AddarAnalytics = {
    track,
    getEvents: () => eventLog.slice(),
    getEventNames: () => eventLog.map((e) => e.event),
    clearEvents: () => {
      eventLog.length = 0;
    },
  };
})();
