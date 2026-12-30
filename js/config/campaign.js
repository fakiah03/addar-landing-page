/**
 * ==========================================================================
 * ADDAR BEAUTY — Konfigurasi Kempen & Copywriting (js/config/campaign.js)
 * ==========================================================================
 * Semua maklumat kempen, had minimum cabutan bertuah (dalam integer sen),
 * dan copywriting persona Kak Lin diasingkan di sini.
 */

window.ADDAR_CAMPAIGN = {
  campaignCode: 'ADDAR-NY-2027',
  year: '2027',
  brand: {
    name: 'ADDAR Beauty',
    tagline: 'Penjagaan Kulit Pilihan Wanita Malaysia',
    logoImageUrl: 'assets/addar-logo-dark.png',
    logoLightImageUrl: 'assets/addar-logo-light.png',
    kakLinName: 'Kak Lin',
    kakLinTitle: 'Perunding Penjagaan Kulit ADDAR Beauty',
    kakLinPortrait: 'assets/kak-lin-real.jpg',
    giftBoxImage: 'assets/gift-box.png',
  },

  luckyDraw: {
    title: 'CABUTAN BERTUAH\nADDAR 2027',
    // Integer sen: RM100.00 = 10000 sen
    minSpendSen: 10000,
    // Isi URL gambar poster/hadiah rasmi apabila tersedia. Jika kosong, komponen disembunyikan secara kemas.
    posterImageUrl: '',
    prizeImageUrl: '',
    ticketAmount: 'RM100',
    ticketUnit: 'SEBULAN',
    ticketCaption: 'Minimum pembelian untuk peluang menyertai cabutan bertuah.',
    howToJoinSteps: [
      'Pilih produk kegemaran akak',
      'Capai pembelian minimum RM100 sebulan',
      'Sahkan tempahan dan pembayaran',
    ],
    verificationDisclaimer:
      'Kelayakan muktamad tertakluk kepada pengesahan tempahan dan pembayaran rasmi ADDAR Beauty. Caj penghantaran tidak termasuk dalam perkiraan RM100.',
    termsAccordion: [
      {
        title: 'Syarat Kelayakan Penyertaan',
        points: [
          'Terbuka kepada pelanggan ADDAR Beauty yang mencapai pembelian minimum RM100 dalam tempoh sebulan.',
          'Caj penghantaran tidak termasuk dalam perkiraan jumlah minimum RM100.',
          'Memilih pakej di halaman ini belum mengesahkan penyertaan secara automatik. Penyertaan rasmi hanya disahkan selepas tempahan dan pembayaran disahkan oleh pihak ADDAR Beauty.',
        ],
      },
      {
        title: 'Maklumat Pengumuman & Terma Am',
        points: [
          'Maklumat lanjut berkaitan tempoh kempen dan pengumuman pemenang adalah tertakluk kepada pengumuman rasmi ADDAR Beauty.',
          'Pihak ADDAR Beauty berhak mengemas kini terma dan syarat rasmi dari semasa ke semasa mengikut keperluan kempen.',
          'Jika akak mempunyai sebarang soalan, akak boleh terus hubungi Kak Lin melalui WhatsApp.',
        ],
      },
    ],
  },

  copywriting: {
    skipButton: 'Lihat Promosi',

    step1: {
      label: 'KHAS BUAT AKAK KESAYANGAN LIN',
      headline: 'Assalamualaikum,\nAkak Kesayangan Lin! ❤️',
      shortMessage:
        'Rindunya Lin dekat akak! Dah lama Lin tak dengar khabar akak. Apa khabar akak sekarang ni? Sihat ke tu? 🥰',
      wellbeingOptions: [
        {
          id: 'sihat',
          label: 'Alhamdulillah, Sihat ❤️',
          variant: 'primary',
          reply:
            'Alhamdulillah, lega Lin dengar! Semoga akak sentiasa diberikan kesihatan dan dimurahkan rezeki. ❤️',
        },
        {
          id: 'kurang-sihat',
          label: 'Kurang Sihat Sikit',
          variant: 'secondary',
          reply:
            'Allahu, semoga akak dipermudahkan segala urusan dan diberikan kesembuhan. Jaga diri baik-baik tau kak. ❤️',
        },
      ],
      continueBtn: 'Teruskan Bersama Lin',
      expandableTitle: 'Baca Ucapan Penuh Kak Lin',
      // Mengekalkan copywriting penghargaan panjang yang telah diluluskan
      fullAppreciationParagraphs: [
        'RINDUNYAAA LIN DEKAT AKAK.. MASIH INGAT LIN LAGI TAK?',
        'Pejam celik dah lama Lin tak dengar khabar daripada akak. Apa khabar akak sekarang ni? Sihat ke tu?',
        'Walaupun dah lama akak tak membeli, Lin tetap menghargai kepercayaan dan sokongan yang pernah akak berikan kepada ADDAR Beauty.',
        'Macam mana keadaan kulit wajah akak sekarang ni? Masih menggunakan produk ADDAR lagi ke?',
        'Lin harap tahun 2027 ni menjadi permulaan yang lebih baik untuk akak kembali menjaga kecantikan dan menyayangi diri sendiri.',
        'Kalau akak perlukan panduan penjagaan kulit, jangan segan nak cari Lin semula tau. Lin sedia membantu akak. 🥰',
        'DAH LAMA TAK BERSAMA, JOM MULAKAN SEMULA PERJALANAN KECANTIKAN AKAK BERSAMA ADDAR!',
      ],
    },

    step2: {
      question: 'Macam mana keadaan kulit akak sekarang?',
      supporting: 'Lin nak tahu perkembangan kulit akak. Pilih jawapan yang paling sesuai ya.',
      surpriseBridge:
        'Terima kasih sebab sudi berkongsi dengan Lin. Sebenarnya Lin ada sesuatu yang istimewa untuk akak! 🤭',
      continueBtn: 'Jom Tengok Kejutan Lin 🎁',
      skinOptions: [
        {
          id: 'semakin-cantik',
          emoji: '😍',
          label: 'Alhamdulillah, semakin cantik',
          reply: 'Alhamdulillah, seronok sangat Lin dengar! Teruskan jaga rutin penjagaan kulit akak ya.',
        },
        {
          id: 'masih-konsisten',
          emoji: '🥰',
          label: 'Masih konsisten pakai ADDAR',
          reply: 'Rajinnya akak jaga rutin secara konsisten! Terima kasih sebab terus percayakan ADDAR Beauty.',
        },
        {
          id: 'masih-ada-masalah',
          emoji: '😔',
          label: 'Masih ada masalah kulit',
          reply: 'Jangan risau ya kak, setiap kulit perlukan penjagaan yang lembut dan sesuai. Lin sedia bantu akak.',
        },
        {
          id: 'lama-tak-pakai',
          emoji: '🤭',
          label: 'Dah lama tak pakai ADDAR',
          reply: 'Tak apa kak, Lin gembira dapat berhubung semula dengan akak hari ni! Akak boleh mula perlahan-lahan semula.',
        },
      ],
    },

    step3: {
      label: 'TANDA PENGHARGAAN DARIPADA LIN',
      headline: 'Lin Ada Kejutan\nIstimewa Untuk Akak!',
      message:
        'Sebagai tanda terima kasih atas sokongan akak selama ni, Lin dah sediakan sesuatu yang istimewa khas untuk akak.',
      buttonText: 'BUKA HADIAH SAYA 🎁',
      tapHint: 'Tekan kotak hadiah atau butang di bawah',
    },

    step4: {
      supporting:
        'Haaa... Akak tahu tak?\n\nDengan pembelian minimum RM100 sebulan, akak berpeluang menyertai Cabutan Bertuah ADDAR 2027!',
      buttonText: 'JOM LIHAT PROMOSI',
    },

    step5: {
      headline: 'Stok Skincare Akak\nMasih Ada Lagi Ke? 🤭',
      supporting: 'Kalau stok akak dah nak habis, inilah masa terbaik untuk restock!',
      askLinButton: 'Saya Nak Tanya Lin Dulu',
      sampleNote:
        'Harga promosi belum termasuk caj penghantaran (jika berkenaan).',
    },

    step6: {
      headline: 'Ini Pilihan Akak ❤️',
      emptyTitle: 'Belum Ada Pakej Dipilih',
      emptyDesc: 'Akak belum memilih sebarang pakej lagi. Jom lihat pakej promosi yang Lin sediakan.',
      emptyCta: 'Lihat Pakej Promosi',
    },

    step7: {
      headline: 'Akak Nak Order\nMacam Mana?',
      supporting: 'Pilih cara yang paling mudah dan selesa untuk akak.',
      optionA: {
        title: 'Saya Nak Order Sendiri',
        description: 'Isi maklumat penghantaran dan pilih cara pembayaran sendiri.',
        buttonText: 'ORDER SENDIRI',
      },
      optionB: {
        title: 'Saya Nak Team Sales Bantu',
        description: 'Team Lin akan bantu akak uruskan tempahan melalui WhatsApp.',
        buttonText: 'CHAT TEAM SALES',
      },
    },
  },
};
