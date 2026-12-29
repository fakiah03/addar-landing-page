/**
 * ==========================================================================
 * ADDAR BEAUTY — Konfigurasi Kempen & Copywriting (js/config/campaign.js)
 * ==========================================================================
 * Semua maklumat kempen, had minimum cabutan bertuah (dalam sen),
 * placeholder rasmi dan copywriting diasingkan di sini.
 */

window.ADDAR_CAMPAIGN = {
  campaignCode: 'ADDAR-NY-2027',
  year: '2027',
  brand: {
    name: 'ADDAR Beauty',
    tagline: 'Penjagaan Kulit Pilihan Wanita Malaysia',
    // Laluan gambar logo rasmi ADDAR Beauty
    logoImageUrl: 'assets/addar-logo-dark.png',
    logoLightImageUrl: 'assets/addar-logo-light.png',
    kakLinName: 'Kak Lin',
    kakLinTitle: 'Perunding Penjagaan Kulit ADDAR Beauty',
    kakLinPortrait: 'assets/kak-lin-portrait.png',
    giftBoxImage: 'assets/gift-box.png',
  },

  luckyDraw: {
    title: 'CABUTAN BERTUAH ADDAR 2027',
    subheadline: 'Akak Berpeluang Menang Hadiah Istimewa!',
    // Integer sen: RM100.00 = 10000 sen
    minSpendSen: 10000,
    posterImageUrl: '',
    posterPlaceholderTitle: 'Poster Rasmi Cabutan Bertuah ADDAR 2027',
    posterPlaceholderNote: 'Ruang poster rasmi kempen (menunggu visual rasmi)',
    prizeImageUrl: '',
    prizePlaceholderTitle: 'Gambar Hadiah Istimewa',
    prizePlaceholderNote: 'Gambar dan senarai hadiah rasmi akan diumumkan kelak',
    periodLabel: 'Tempoh Kempen',
    periodValue: '[Tarikh Mula – Tarikh Tamat Akan Diumumkan]',
    howToJoinSteps: [
      'Pilih pakej ADDAR Beauty kegemaran akak dengan jumlah pembelian minimum RM100 dalam tempoh sebulan.',
      'Teruskan tempahan sama ada secara Order Sendiri atau melalui bantuan Team Sales Kak Lin di WhatsApp.',
      'Penyertaan akan direkodkan selepas tempahan dan pembayaran disahkan mengikut terma rasmi ADDAR Beauty.',
    ],
    verificationDisclaimer:
      'Nota: Memilih pakej di halaman ini belum mengesahkan penyertaan. Penyertaan rasmi hanya disahkan selepas tempahan dan pembayaran disahkan mengikut terma rasmi ADDAR Beauty.',
    termsAccordion: [
      {
        title: 'Syarat Kelayakan Penyertaan',
        points: [
          'Terbuka kepada pelanggan ADDAR Beauty yang mencapai pembelian minimum RM100 dalam tempoh sebulan sepanjang tempoh kempen.',
          'Caj penghantaran tidak termasuk dalam perkiraan jumlah minimum RM100.',
          'Penyertaan hanya disahkan selepas pesanan sebenar disahkan oleh pihak ADDAR Beauty mengikut terma rasmi.',
          '[Syarat tambahan rasmi akan dikemas kini apabila diumumkan.]',
        ],
      },
      {
        title: 'Tempoh Kempen & Pengumuman Pemenang',
        points: [
          'Tempoh kempen: [Tarikh Mula – Tarikh Tamat Akan Diumumkan].',
          'Tarikh cabutan dan pengumuman pemenang: [Akan Diumumkan Oleh Pihak ADDAR Beauty].',
        ],
      },
      {
        title: 'Maklumat Hadiah & Terma Am',
        points: [
          'Senarai hadiah rasmi dan nilai hadiah: [Akan Diumumkan Oleh Pihak ADDAR Beauty].',
          'Pihak ADDAR Beauty berhak mengemas kini terma dan syarat rasmi dari semasa ke semasa.',
          'Jika akak ada sebarang soalan, tekan sahaja butang "Perlukan Bantuan?" untuk bertanya terus kepada Kak Lin.',
        ],
      },
    ],
  },

  copywriting: {
    skipButton: 'Terus Lihat Promosi',
    progressSteps: [
      { id: 'greeting', label: 'Sapaan' },
      { id: 'surprise', label: 'Kejutan' },
      { id: 'luckydraw', label: 'Cabutan Bertuah' },
      { id: 'shop', label: 'Pilih Pakej' },
      { id: 'checkout', label: 'Tempahan' },
    ],

    greeting: {
      eyebrow: 'KHAS BUAT AKAK YANG PERNAH BERSAMA ADDAR BEAUTY',
      headline: 'Assalamualaikum Akak Kesayangan Lin! ❤️',
      paragraphs: [
        'RINDUNYAAA LIN DEKAT AKAK.. MASIH INGAT LIN LAGI TAK?',
        'Pejam celik dah lama Lin tak dengar khabar daripada akak. Apa khabar akak sekarang ni? Sihat ke tu?',
        'Walaupun dah lama akak tak membeli, Lin tetap menghargai kepercayaan dan sokongan yang pernah akak berikan kepada ADDAR Beauty.',
        'Macam mana keadaan kulit wajah akak sekarang ni? Masih menggunakan produk ADDAR lagi ke?',
        'Lin harap tahun 2027 ni menjadi permulaan yang lebih baik untuk akak kembali menjaga kecantikan dan menyayangi diri sendiri.',
        'Kalau akak perlukan panduan penjagaan kulit, jangan segan nak cari Lin semula tau. Lin sedia membantu akak. 🥰',
        'DAH LAMA TAK BERSAMA, JOM MULAKAN SEMULA PERJALANAN KECANTIKAN AKAK BERSAMA ADDAR!',
      ],
      question: 'Macam mana keadaan kulit akak sekarang?',
      hint: 'Tekan satu pilihan di bawah supaya Lin tahu perkembangan kulit akak.',
      continueBtn: 'Lihat Kejutan Daripada Lin',
      skinOptions: [
        {
          id: 'semakin-cantik',
          emoji: '😍',
          label: 'Alhamdulillah, semakin cantik.',
          reply:
            'Alhamdulillah, seronok sangat Lin dengar! Teruskan jaga rutin penjagaan kulit akak ya. Jom tengok kejutan istimewa yang Lin dah sediakan untuk akak hari ni.',
        },
        {
          id: 'masih-konsisten',
          emoji: '🥰',
          label: 'Masih konsisten pakai ADDAR.',
          reply:
            'Rajinnya akak jaga rutin secara konsisten! Terima kasih sangat-sangat sebab terus percayakan ADDAR Beauty. Lin ada sediakan kejutan khas untuk akak.',
        },
        {
          id: 'masih-ada-masalah',
          emoji: '😔',
          label: 'Masih ada masalah kulit.',
          reply:
            'Terima kasih sebab sudi berkongsi dengan Lin, kak. Jangan risau ya, setiap kulit perlukan perhatian yang lembut dan sesuai. Nanti akak boleh tengok pakej atau terus tanya team Lin untuk cadangan.',
        },
        {
          id: 'lama-tak-pakai',
          emoji: '🤭',
          label: 'Dah lama tak pakai ADDAR.',
          reply:
            'Tak apa kak, Lin gembira sangat dapat berhubung semula dengan akak hari ni! Akak boleh mula perlahan-lahan semula ikut keselesaan kulit akak. Jom tengok kejutan yang Lin nak kongsikan.',
        },
      ],
    },

    surprise: {
      eyebrow: 'TANDA PENGHARGAAN DARIPADA KAK LIN',
      headline: 'Lin Ada Kejutan Istimewa Untuk Akak!',
      body: 'Sebagai tanda penghargaan atas sokongan dan kesetiaan akak selama ni, Lin dah sediakan sesuatu yang istimewa sempena tahun baru!',
      buttonText: 'BUKA KEJUTAN SAYA',
      tapHint: 'Tekan kotak hadiah ini atau butang di bawah',
    },

    luckyDraw: {
      paragraphs: [
        'Haaa... Akak tahu tak?',
        'Dengan pembelian minimum RM100 sebulan, akak berpeluang menyertai Cabutan Bertuah ADDAR 2027!',
        'Sambil akak jaga kecantikan diri, mana tahu rezeki akak pula tahun ni!',
      ],
      buttonText: 'SAYA NAK PELUANG MENANG!',
    },

    softSelling: {
      eyebrow: 'PAKEJ ISTIMEWA ADDAR BEAUTY 2027',
      headline: 'Stok Skincare Akak Masih Ada Lagi Ke? 🤭',
      paragraphs: [
        'Kalau stok akak dah nak habis, memang cantik sangatlah masanya ni!',
        'Sambil akak restock skincare kesayangan akak, akak juga berpeluang menyertai cabutan bertuah.',
        'Lin dah sediakan beberapa pakej istimewa untuk akak pilih.',
      ],
      askLinButton: 'Saya Nak Tanya Lin Dulu',
      sampleNote:
        'Nota: Pakej di bawah menggunakan data sampel promosi sedia ada sementara menunggu senarai pakej rasmi Januari 2027.',
    },

    orderSummary: {
      headline: 'Jom Semak Pilihan Akak Dulu!',
      emptyTitle: 'Belum Ada Pakej Dipilih',
      emptyDesc: 'Akak belum memilih sebarang pakej lagi. Jom lihat pakej promosi istimewa yang Lin sediakan.',
      emptyCta: 'Lihat Pakej Promosi',
    },

    checkoutMethod: {
      headline: 'Akak Nak Order Macam Mana? 🥰',
      subheadline:
        'Akak boleh terus buat tempahan sendiri atau kalau akak perlukan bantuan, team Lin sentiasa bersedia untuk membantu akak.',
      optionA: {
        title: 'Saya Nak Order Sendiri',
        description:
          'Mudah dan cepat! Akak boleh terus isi maklumat penghantaran dan pilih cara pembayaran sendiri.',
        benefits: [
          'Tak perlu tunggu balasan',
          'Pilih pembayaran sendiri',
          'Teruskan tempahan pada bila-bila masa',
        ],
        buttonText: 'ORDER SENDIRI',
      },
      optionB: {
        title: 'Saya Nak Team Sales Bantu',
        description:
          'Masih ada pertanyaan atau perlukan bantuan? Team Lin boleh bantu akak uruskan tempahan secara personal.',
        benefits: [
          'Boleh bertanya tentang produk',
          'Bantuan pemilihan pakej',
          'Dibantu oleh Team Sales',
        ],
        buttonText: 'CHAT TEAM SALES',
      },
    },
  },
};
