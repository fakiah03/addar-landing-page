/**
 * ==========================================================================
 * ADDAR BEAUTY — Konfigurasi Penghantaran & COD (js/config/shipping.js)
 * ==========================================================================
 * Semua kadar penghantaran dan polisi COD disimpan dalam INTEGER SEN
 * supaya mudah dikemas kini untuk kempen akan datang.
 */

window.ADDAR_SHIPPING = {
  // Kadar dalam integer sen
  ratesSen: {
    online: 0, // Percuma penghantaran
    cod_semenanjung: 1000, // RM10.00
    cod_sabah_sarawak: 1500, // RM15.00
  },

  codPolicy: {
    cancellationPenaltySen: 1500, // RM15.00
    title: 'Polisi Cash On Delivery (COD)',
    summary:
      'Caj penghantaran COD ialah RM10 (Semenanjung Malaysia) dan RM15 (Sabah & Sarawak). Penalti pembatalan COD sebanyak RM15 akan dikenakan sekiranya bungkusan ditolak atau dibatalkan selepas dihantar.',
    checkboxLabel:
      'Saya faham kadar caj COD dan polisi penalti pembatalan COD sebanyak RM15.',
  },

  paymentMethods: [
    {
      id: 'online',
      label: 'Pembayaran Online',
      badge: 'PERCUMA PENGHANTARAN',
      description: 'FPX / Perbankan Dalam Talian (Simulasi Mockup). Tiada caj penghantaran.',
    },
    {
      id: 'cod',
      label: 'Cash On Delivery (COD)',
      badge: 'BAYAR BILA BARANG SAMPAI',
      description: 'Semenanjung Malaysia RM10.00 • Sabah & Sarawak RM15.00.',
    },
  ],

  states: [
    { name: 'Johor', region: 'semenanjung' },
    { name: 'Kedah', region: 'semenanjung' },
    { name: 'Kelantan', region: 'semenanjung' },
    { name: 'Melaka', region: 'semenanjung' },
    { name: 'Negeri Sembilan', region: 'semenanjung' },
    { name: 'Pahang', region: 'semenanjung' },
    { name: 'Perak', region: 'semenanjung' },
    { name: 'Perlis', region: 'semenanjung' },
    { name: 'Pulau Pinang', region: 'semenanjung' },
    { name: 'Selangor', region: 'semenanjung' },
    { name: 'Terengganu', region: 'semenanjung' },
    { name: 'WP Kuala Lumpur', region: 'semenanjung' },
    { name: 'WP Putrajaya', region: 'semenanjung' },
    { name: 'Sabah', region: 'sabah_sarawak' },
    { name: 'Sarawak', region: 'sabah_sarawak' },
    { name: 'WP Labuan', region: 'sabah_sarawak' },
  ],

  getRegionByState(stateName) {
    const found = this.states.find((s) => s.name === stateName);
    return found ? found.region : null;
  },

  calculateShippingSen(paymentMethod, stateName) {
    if (paymentMethod === 'online') {
      return this.ratesSen.online;
    }
    if (paymentMethod === 'cod') {
      const region = this.getRegionByState(stateName);
      if (region === 'sabah_sarawak') {
        return this.ratesSen.cod_sabah_sarawak;
      }
      // Default Semenanjung jika negeri Semenanjung atau belum dipilih
      return this.ratesSen.cod_semenanjung;
    }
    return 0;
  },
};
