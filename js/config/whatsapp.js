/**
 * ==========================================================================
 * ADDAR BEAUTY — Konfigurasi WhatsApp & Pembina Mesej (js/config/whatsapp.js)
 * ==========================================================================
 * Menjana URL Click-to-Chat WhatsApp secara dinamik menggunakan encodeURIComponent().
 * Tidak menghantar mesej secara automatik — pelanggan menekan Send sendiri.
 */

window.ADDAR_WHATSAPP = {
  number: '60103718996',
  displayNumber: '010-371 8996',
  floatingLabel: 'Perlukan Bantuan?',
  enquiryMessage:
    'Assalamualaikum Kak Lin! Saya nak tanya tentang promosi ADDAR Beauty 2027. Boleh bantu saya pilih pakej yang sesuai?',

  formatRM(sen) {
    return 'RM' + (sen / 100).toFixed(2);
  },

  buildUrl(message) {
    return 'https://wa.me/' + this.number + '?text=' + encodeURIComponent(message);
  },

  buildEnquiryUrl() {
    return this.buildUrl(this.enquiryMessage);
  },

  /**
   * Menjana mesej tempahan WhatsApp secara dinamik berdasarkan pilihan cart.
   * Jawapan keadaan kulit hanya dimasukkan jika pelanggan memilih untuk berkongsi.
   */
  buildOrderMessage({ items, subtotalSen, shareSkinCondition, skinConditionLabel }) {
    const lines = [
      'Assalamualaikum Kak Lin! ❤️',
      '',
      'Saya berminat dengan promosi ADDAR Beauty 2027 dan perlukan bantuan untuk membuat tempahan.',
    ];

    if (shareSkinCondition && skinConditionLabel) {
      lines.push('', 'Keadaan kulit saya:', skinConditionLabel);
    }

    lines.push('', '🛍️ PILIHAN PAKEJ SAYA');

    items.forEach((entry, index) => {
      const pkg = entry.pkg;
      const lineTotalSen = pkg.priceSen * entry.qty;

      lines.push('');
      lines.push(index + 1 + '. ' + pkg.productName + ' – ' + pkg.packageName);
      lines.push('   ' + pkg.contents);
      if (pkg.isFoundation && entry.shades && entry.shades.length > 0) {
        const shadeSummary =
          entry.shades.length === 1
            ? entry.shades[0]
            : entry.shades.map((s, i) => 'Unit ' + (i + 1) + ': ' + s).join(', ');
        lines.push('   Warna Foundation: ' + shadeSummary);
      }
      lines.push('   Kuantiti: ' + entry.qty);
      lines.push('   ' + this.formatRM(lineTotalSen));
    });

    lines.push(
      '',
      '💰 Jumlah: ' + this.formatRM(subtotalSen),
      '(Belum termasuk caj penghantaran)',
      '',
      '🎁 Saya juga berminat dengan Cabutan Bertuah 2027.',
      '',
      'Boleh bantu saya semak stok dan teruskan tempahan?'
    );

    return lines.join('\n');
  },
};
