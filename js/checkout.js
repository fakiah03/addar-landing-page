/**
 * ==========================================================================
 * ADDAR BEAUTY — Self Checkout Logic & Validation (js/checkout.js)
 * ==========================================================================
 * Mod Simulasi Mockup:
 * - Tidak memproses pembayaran sebenar.
 * - Tidak menyimpan data pelanggan sebenar.
 * - Tidak mencipta pesanan sebenar atau menyambung payment gateway.
 * - Menyediakan struktur payload sedia untuk integrasi ADDAR Store / OFS kelak.
 */

window.AddarCheckout = (function () {
  'use strict';

  function formatRM(sen) {
    return 'RM' + (sen / 100).toFixed(2);
  }

  function validateForm(formData) {
    const errors = {};

    if (!formData.fullName || formData.fullName.trim().length < 2) {
      errors.fullName = 'Sila masukkan nama penuh akak.';
    }

    const digits = (formData.phone || '').replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 13) {
      errors.phone = 'Sila masukkan nombor telefon yang sah (contoh: 0123456789).';
    }

    if (!formData.address || formData.address.trim().length < 6) {
      errors.address = 'Sila masukkan alamat penghantaran yang lengkap.';
    }

    const postcodeDigits = (formData.postcode || '').replace(/\D/g, '');
    if (postcodeDigits.length !== 5) {
      errors.postcode = 'Poskod mestilah 5 digit nombor (contoh: 43000).';
    }

    if (!formData.city || formData.city.trim().length < 2) {
      errors.city = 'Sila masukkan nama bandar.';
    }

    if (!formData.state) {
      errors.state = 'Sila pilih negeri penghantaran.';
    }

    if (!formData.paymentMethod) {
      errors.paymentMethod = 'Sila pilih kaedah pembayaran.';
    }

    if (formData.paymentMethod === 'cod' && !formData.codAgreed) {
      errors.codAgreed = 'Sila tandakan persetujuan polisi penalti pembatalan COD RM15 terlebih dahulu.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Membina struktur payload demo yang sedia untuk integrasi ADDAR Store / OFS
   * pada fasa produksi kelak (tidak dihantar ke mana-mana pelayan buat masa ini).
   */
  function buildIntegrationPayload({ items, subtotalSen, discountSen, shippingSen, finalTotalSen, formData }) {
    const demoRef = 'DEMO-' + Date.now().toString().slice(-6);
    return {
      mode: 'MOCKUP_SIMULATION_ONLY',
      demoReference: demoRef,
      campaignCode: window.ADDAR_CAMPAIGN.campaignCode,
      createdAt: new Date().toISOString(),
      items: items.map((entry) => ({
        productId: entry.pkg.productId,
        packageId: entry.pkg.packageId,
        productName: entry.pkg.productName,
        packageName: entry.pkg.packageName,
        variant: entry.pkg.contents,
        foundationShades: entry.pkg.isFoundation ? entry.shades.slice() : [],
        quantity: entry.qty,
        unitPriceSen: entry.pkg.priceSen,
        lineSubtotalSen: entry.pkg.priceSen * entry.qty,
      })),
      pricing: {
        subtotalSen,
        discountSen,
        shippingSen,
        finalTotalSen,
        currency: 'MYR',
      },
      paymentMethod: formData.paymentMethod,
      shippingRegion: window.ADDAR_SHIPPING.getRegionByState(formData.state),
      // Maklumat pelanggan hanya dipaparkan pada skrin simulasi, tidak disimpan ke storan/database
      customerPreview: {
        state: formData.state,
        city: formData.city.trim(),
        postcode: formData.postcode.trim(),
      },
      luckyDrawEligiblePreview: subtotalSen >= window.ADDAR_CAMPAIGN.luckyDraw.minSpendSen,
    };
  }

  return {
    formatRM,
    validateForm,
    buildIntegrationPayload,
  };
})();
