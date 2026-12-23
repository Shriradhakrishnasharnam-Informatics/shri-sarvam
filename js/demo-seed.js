/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

window.ShriDemo = (() => {
  // Generate crisp, offline SVG data-URI posters (zero broken external links!)
  function makePosterSvg({ title, subtitle, accentA, accentB, symbol, vertical = false }) {
    const w = vertical ? 540 : 960;
    const h = vertical ? 960 : 540;
    const cx = w / 2;
    const cy = vertical ? 350 : 210;
    const r = vertical ? 150 : 112;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${accentA}"/>
          <stop offset="100%" stop-color="${accentB}"/>
        </linearGradient>
        <radialGradient id="halo" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#FFD54F" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#FFD54F" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>
      <rect width="${w}" height="${h}" fill="url(#halo)"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#FFD54F" stroke-opacity="0.28" stroke-width="2.5"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.72)}" fill="rgba(255,255,255,0.08)" stroke="#FFD54F" stroke-opacity="0.45" stroke-width="2"/>
      <text x="${cx}" y="${cy + (vertical ? 34 : 26)}" text-anchor="middle" font-family="'Noto Serif Devanagari', Georgia, serif" font-size="${vertical ? 92 : 72}" font-weight="700" fill="#FFF8E1">${escapeXml(symbol)}</text>
      <text x="${cx}" y="${vertical ? 580 : 390}" text-anchor="middle" font-family="'Noto Serif Devanagari', Georgia, serif" font-size="${vertical ? 42 : 44}" font-weight="700" fill="#FFFFFF">${escapeXml(title)}</text>
      <text x="${cx}" y="${vertical ? 635 : 440}" text-anchor="middle" font-family="'Noto Sans Devanagari', sans-serif" font-size="${vertical ? 24 : 22}" fill="#FFE8B5">${escapeXml(subtitle)}</text>
      <text x="${cx}" y="${h - (vertical ? 70 : 36)}" text-anchor="middle" font-family="'Noto Sans Devanagari', sans-serif" font-size="16" letter-spacing="2" fill="rgba(255,248,225,0.72)">SHRI SARVAM · OFFLINE DEMO</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const now = Date.now();
  const hrs = (h) => new Date(now - h * 3600 * 1000).toISOString();

  function buildSeedData() {
    const channels = [
      {
        id: '@shri_informatics',
        name: 'Shriradhakrishnasharnam Informatics',
        handle: '@shri_informatics',
        bio: {
          en: 'Open-source, offline-first digital tools crafted for clarity, dignity, and sovereignty.',
          hi: 'स्पष्टता, गरिमा और डिजिटल स्वायत्तता हेतु मुक्त-स्रोत, ऑफ़लाइन-प्रथम उपकरण।',
          sa: 'स्पष्टतायै गरिम्णे स्वायत्ततायै च मुक्तस्रोत-ऑफ़लाइन-उपकरणानि।'
        },
        avatar: './favicon.svg',
        verified: true,
        isDemo: true
      },
      {
        id: '@vedic_science',
        name: 'Surya Siddhanta Circle',
        handle: '@vedic_science',
        bio: {
          en: 'Exploring classical Indian astronomy, panchang mathematics, and modern cosmology.',
          hi: 'भारतीय खगोलशास्त्र, पञ्चाङ्ग गणित और आधुनिक ब्रह्मांड विज्ञान का अध्ययन।',
          sa: 'भारतीय-खगोलशास्त्रस्य पञ्चाङ्ग-गणितस्य आधुनिक-ब्रह्माण्डविज्ञानस्य च अध्ययनम्।'
        },
        avatar: '',
        verified: false,
        isDemo: true
      },
      {
        id: '@sanskrit_studio',
        name: 'Panini & Code',
        handle: '@sanskrit_studio',
        bio: {
          en: 'Where classical Sanskrit grammar meets formal languages and clean software design.',
          hi: 'पाणिनीय व्याकरण, औपचारिक भाषा विज्ञान और स्वच्छ सॉफ़्टवेयर अभिकल्पन का संगम।',
          sa: 'पाणिनीय-व्याकरणस्य औपचारिक-भाषाविज्ञानस्य स्वच्छ-तन्त्राभिकल्पनस्य च सङ्गमः।'
        },
        avatar: '',
        verified: false,
        isDemo: true
      }
    ];

    const videos = [
      {
        id: 'demo_vid_1',
        title: {
          en: 'Inside the Shri Ecosystem: Offline-First Software for Everyone',
          hi: 'श्री इकोसिस्टम की संरचना: सबके लिए ऑफ़लाइन-प्रथम सॉफ़्टवेयर',
          sa: 'श्री-परिस्थितितन्त्रस्य संरचना: सर्वेभ्यः ऑफ़लाइन-प्रथमं तन्त्रांशम्'
        },
        description: {
          en: 'A guided walkthrough of how all 8 Shri applications—from Panchangam, Naam Jaap Sadhana, and Pratispardha to Karyalaya, Vittam, Aarogyam, Anveshaka, and Sanganaka—run privately on your device with zero tracking and full local ownership.',
          hi: 'पञ्चाङ्गम्, नाम जप साधना और प्रतिस्पर्धा से लेकर कार्यालय, वित्तम्, आरोग्यम्, अन्वेषक और संगणक तक—सभी 8 श्री ऐप बिना किसी ट्रैकिंग के आपके डिवाइस पर कैसे चलते हैं, इसका संपूर्ण परिचय।',
          sa: 'पञ्चाङ्गम् नामजपसाधना प्रतिस्पर्धा कार्यालयः वित्तम् आरोग्यम् अन्वेषकः सङ्गणकः इति अष्ट श्री-अनुप्रयोगाः कथं गोपनीयतया यन्त्रे प्रवर्तन्ते इति परिचयः।'
        },
        category: 'technology',
        channelHandle: '@shri_informatics',
        channelName: 'Shriradhakrishnasharnam Informatics',
        duration: '06:30',
        durationSec: 390,
        views: 4820,
        likes: 412,
        palette: ['#B33912', '#4F1028'],
        symbol: 'श्री',
        poster: makePosterSvg({
          title: 'Shri Ecosystem',
          subtitle: '8 Offline-First Open-Source Apps',
          accentA: '#D84315',
          accentB: '#5D1032',
          symbol: 'श्री'
        }),
        chapters: [
          { time: 0, label: { en: 'Vision & Privacy Rules', hi: 'दृष्टि व गोपनीयता नियम', sa: 'दृष्टिः गोपनीयता च' } },
          { time: 95, label: { en: 'Panchangam & Pratispardha', hi: 'पञ्चाङ्गम् व प्रतिस्पर्धा', sa: 'पञ्चाङ्गं प्रतिस्पर्धा च' } },
          { time: 195, label: { en: 'Karyalaya, Vittam & Aarogyam', hi: 'कार्यालय, वित्तम् व आरोग्यम्', sa: 'कार्यालयः वित्तम् आरोग्यं च' } },
          { time: 300, label: { en: 'Anveshaka & Sanganaka', hi: 'अन्वेषक व संगणक', sa: 'अन्वेषकः सङ्गणकश्च' } }
        ],
        tags: ['#ShriSarvam', '#OfflineFirst', '#OpenSource'],
        isDemo: true,
        isLocal: false,
        createdAt: hrs(52)
      },
      {
        id: 'demo_vid_2',
        title: {
          en: 'How Tithi, Nakshatra & Solar Longitude Work Together',
          hi: 'तिथि, नक्षत्र और सूर्य-चंद्र देशांतर का गणित',
          sa: 'तिथि-नक्षत्र-सूर्याचन्द्र-देशान्तराणां गणितम्'
        },
        description: {
          en: 'Understanding the exact astronomical difference of 12 degrees between the Moon and Sun that defines every lunar Tithi, explained visually with clean geometric chapters.',
          hi: 'सूर्य और चंद्रमा के मध्य 12 अंश के अंतर से प्रत्येक तिथि का निर्धारण कैसे होता है—सचित्र खगोलीय व्याख्या।',
          sa: 'सूर्यचन्द्रयोः मध्ये द्वादशांशानां अन्तरेण तिथेः निर्धारणं कथं भवति इति सचित्रं व्याख्यानम्।'
        },
        category: 'science',
        channelHandle: '@vedic_science',
        channelName: 'Surya Siddhanta Circle',
        duration: '08:15',
        durationSec: 495,
        views: 3190,
        likes: 289,
        palette: ['#0F6D66', '#162F4A'],
        symbol: 'ॐ',
        poster: makePosterSvg({
          title: 'Astronomy of Tithi',
          subtitle: '12° Solar-Lunar Angular Math',
          accentA: '#0F6D66',
          accentB: '#162F4A',
          symbol: '☽'
        }),
        chapters: [
          { time: 0, label: { en: 'Ecliptic Circle (360°)', hi: 'क्रांतिवृत्त (360°)', sa: 'क्रान्तिवृत्तम् (360°)' } },
          { time: 130, label: { en: 'Defining One Tithi (12°)', hi: 'एक तिथि की परिभाषा (12°)', sa: 'एका तिथिः (12°)' } },
          { time: 290, label: { en: '27 Nakshatras Explained', hi: '27 नक्षत्रों का विभाजन', sa: 'सप्तविंशति-नक्षत्राणि' } },
          { time: 410, label: { en: 'Adhik Maas Balance', hi: 'अधिक मास का संतुलन', sa: 'अधिकमास-सन्तुलनम्' } }
        ],
        tags: ['#Astronomy', '#Panchangam', '#Science'],
        isDemo: true,
        isLocal: false,
        createdAt: hrs(36)
      },
      {
        id: 'demo_vid_3',
        title: {
          en: 'Panini’s Ashtadhyayi as a Formal Rule Engine',
          hi: 'पाणिनि की अष्टाध्यायी: एक औपचारिक नियम प्रणाली',
          sa: 'पाणिनीय-अष्टाध्यायी: औपचारिक-नियम-व्यवस्था'
        },
        description: {
          en: 'A beginner-friendly introduction to Shiva Sutras, Pratyaharas, and meta-rules (Paribhasha) that inspired modern grammar notation in computer science.',
          hi: 'शिवसूत्र, प्रत्याहार और परिभाषा सूत्रों का सरल परिचय, जो आधुनिक कंप्यूटर भाषा व्याकरण के समान अत्यंत सुव्यवस्थित हैं।',
          sa: 'शिवसूत्राणां प्रत्याहाराणां परिभाषासूत्राणां च सरलः परिचयः।'
        },
        category: 'philosophy',
        channelHandle: '@sanskrit_studio',
        channelName: 'Panini & Code',
        duration: '05:40',
        durationSec: 340,
        views: 2740,
        likes: 334,
        palette: ['#8C2D19', '#3D2212'],
        symbol: 'अ',
        poster: makePosterSvg({
          title: 'Ashtadhyayi & Logic',
          subtitle: 'Formal Rules in Classical Sanskrit',
          accentA: '#8C2D19',
          accentB: '#3D2212',
          symbol: 'अ'
        }),
        chapters: [
          { time: 0, label: { en: 'The 14 Shiva Sutras', hi: '14 शिवसूत्र', sa: 'चतुर्दश शिवसूत्राणि' } },
          { time: 115, label: { en: 'Building Pratyaharas', hi: 'प्रत्याहार निर्माण', sa: 'प्रत्याहार-निर्माणम्' } },
          { time: 230, label: { en: 'Meta-Rules & Recursion', hi: 'परिभाषा व पुनरावृत्ति', sa: 'परिभाषा पुनरावृत्तिश्च' } }
        ],
        tags: ['#Sanskrit', '#Panini', '#Philosophy'],
        isDemo: true,
        isLocal: false,
        createdAt: hrs(24)
      },
      {
        id: 'demo_vid_4',
        title: {
          en: 'Designing Readable Devanagari UI for 12-Inch Tablets',
          hi: '12-इंच टैबलेट हेतु पठनीय देवनागरी यूज़र इंटरफ़ेस',
          sa: 'द्वादशाङ्गुल-फलकाय पठनीय-देवनागरी-निर्माणम्'
        },
        description: {
          en: 'Practical tips for preventing upper and lower matra clipping, selecting balanced line heights, and maintaining crystal-clear contrast in Grayscale reading mode.',
          hi: 'मात्राओं के कटने से बचाव, सही पंक्ति-ऊँचाई और ग्रेस्केल रीडिंग मोड में स्पष्ट कॉन्ट्रास्ट बनाए रखने के व्यावहारिक उपाय।',
          sa: 'मात्रा-छेदन-निवारणाय समुचित-पङ्क्ति-ऊर्ध्वतायै धूसर-विधौ स्पष्टतायै च उपायाः।'
        },
        category: 'tutorials',
        channelHandle: '@shri_informatics',
        channelName: 'Shriradhakrishnasharnam Informatics',
        duration: '04:50',
        durationSec: 290,
        views: 1860,
        likes: 205,
        palette: ['#1E3A5F', '#0F4C48'],
        symbol: 'क',
        poster: makePosterSvg({
          title: 'Devanagari Typography',
          subtitle: 'Contrast, Line-Height & Grayscale',
          accentA: '#1E3A5F',
          accentB: '#0F4C48',
          symbol: 'क'
        }),
        chapters: [
          { time: 0, label: { en: 'Font Pairing Standard', hi: 'फ़ॉन्ट चयन मानक', sa: 'अक्षर-युगल-मानकम्' } },
          { time: 110, label: { en: 'Matra-Safe Line Heights', hi: 'मात्रा-सुरक्षित ऊँचाई', sa: 'मात्रा-सुरक्षिता ऊर्ध्वता' } },
          { time: 200, label: { en: 'Testing Grayscale Mode', hi: 'ग्रेस्केल मोड परीक्षण', sa: 'धूसर-विधि-परीक्षणम्' } }
        ],
        tags: ['#Typography', '#Accessibility', '#Tutorials'],
        isDemo: true,
        isLocal: false,
        createdAt: hrs(12)
      }
    ];

    const clips = [
      {
        id: 'demo_clip_1',
        channelHandle: '@shri_informatics',
        channelName: 'Shriradhakrishnasharnam Informatics',
        caption: {
          en: 'Did you know? All 8 Shri apps work offline with zero ads and zero trackers. Host your own channel with one JSON file! #ShriSarvam #OfflineFirst #OpenSource',
          hi: 'क्या आप जानते हैं? सभी 8 श्री ऐप बिना विज्ञापन और बिना ट्रैकर के ऑफ़लाइन चलते हैं। एक JSON फ़ाइल से अपना चैनल शुरू करें! #ShriSarvam #OfflineFirst #OpenSource',
          sa: 'किं भवन्तः जानन्ति? सर्वाणि अष्ट श्री-उपकरणानि विज्ञापनान् विना ऑफ़लाइन प्रवर्तन्ते। #ShriSarvam #OfflineFirst #OpenSource'
        },
        durationSec: 18,
        likes: 318,
        palette: ['#D84315', '#541229'],
        symbol: 'श्री',
        poster: makePosterSvg({
          title: 'Zero Trackers',
          subtitle: '8 Offline Shri Apps in One Shell',
          accentA: '#D84315',
          accentB: '#541229',
          symbol: 'श्री',
          vertical: true
        }),
        tags: ['#ShriSarvam', '#OfflineFirst', '#OpenSource'],
        isDemo: true,
        isLocal: false,
        createdAt: hrs(18)
      },
      {
        id: 'demo_clip_2',
        channelHandle: '@vedic_science',
        channelName: 'Surya Siddhanta Circle',
        caption: {
          en: 'One lunar Tithi = every 12° gained by the Moon ahead of the Sun. 30 × 12° = 360° full synodic cycle! #Astronomy #Panchangam #Science',
          hi: 'एक चंद्र तिथि = चंद्रमा द्वारा सूर्य से आगे बढ़ी हर 12° दूरी। 30 × 12° = 360° पूर्ण चक्र! #Astronomy #Panchangam #Science',
          sa: 'एका तिथिः = चन्द्रस्य सूर्यात् द्वादशांश-अन्तरम्। 30 × 12° = 360° पूर्णचक्रम्! #Astronomy #Panchangam #Science'
        },
        durationSec: 20,
        likes: 264,
        palette: ['#0F6D66', '#102A43'],
        symbol: '☽',
        poster: makePosterSvg({
          title: '12° = 1 Tithi',
          subtitle: 'The Geometry of Lunar Time',
          accentA: '#0F6D66',
          accentB: '#102A43',
          symbol: '☽',
          vertical: true
        }),
        tags: ['#Astronomy', '#Panchangam', '#Science'],
        isDemo: true,
        isLocal: false,
        createdAt: hrs(10)
      },
      {
        id: 'demo_clip_3',
        channelHandle: '@sanskrit_studio',
        channelName: 'Panini & Code',
        caption: {
          en: 'अच् (ac) compresses every Sanskrit vowel into a two-letter symbol using the Shiva Sutras. Ancient lossless notation! #Sanskrit #Panini #Linguistics',
          hi: '‘अच्’ प्रत्याहार केवल दो अक्षरों में संस्कृत के सभी स्वरों को समेट लेता है। प्राचीन संक्षिप्त संकेत प्रणाली! #Sanskrit #Panini #Linguistics',
          sa: '‘अच्’ प्रत्याहारः केवलं द्वाभ्याम् अक्षराभ्यां सर्वान् स्वरान् संगृह्णाति! #Sanskrit #Panini #Linguistics'
        },
        durationSec: 16,
        likes: 409,
        palette: ['#9A3412', '#2E1810'],
        symbol: 'अच्',
        poster: makePosterSvg({
          title: 'अच् = All Vowels',
          subtitle: 'Compression in Shiva Sutras',
          accentA: '#9A3412',
          accentB: '#2E1810',
          symbol: 'अच्',
          vertical: true
        }),
        tags: ['#Sanskrit', '#Panini', '#Linguistics'],
        isDemo: true,
        isLocal: false,
        createdAt: hrs(5)
      }
    ];

    const posts = [
      {
        id: 'demo_post_1',
        channelHandle: '@shri_informatics',
        channelName: 'Shriradhakrishnasharnam Informatics',
        text: {
          en: 'Welcome to Shri Sarvam! Every feature—our 8-app launcher, Video Channels, Vertical Short Clips, and this chronological Microblog—runs offline with zero trackers and zero ads. Try exporting your channel as a portable shri-feed.json in Creator Studio! #ShriSarvam #OfflineFirst #OpenSource',
          hi: 'श्री सर्वम् में आपका स्वागत है! सभी 8 श्री ऐप्स, वीडियो मंच, लघु वीडियो और यह कालक्रमानुसार विचार मंच बिना किसी ट्रैकर या विज्ञापन के ऑफ़लाइन चलते हैं। क्रिएटर स्टूडियो से अपना चैनल shri-feed.json में निर्यात करके देखें! #ShriSarvam #OfflineFirst #OpenSource',
          sa: 'श्री सर्वम् इत्यत्र स्वागतम्! अष्ट श्री-अनुप्रयोगाः, दीर्घ-चलचित्रम्, लघु-चलचित्रम्, अयं विचार-मञ्चश्च विज्ञापनान् विना ऑफ़लाइन प्रवर्तन्ते। #ShriSarvam #OfflineFirst #OpenSource'
        },
        likes: 128,
        reposts: 34,
        tags: ['#ShriSarvam', '#OfflineFirst', '#OpenSource'],
        linkPreview: {
          url: 'https://shriradhakrishnasharnam-informatics.github.io/',
          title: 'Shriradhakrishnasharnam Informatics Portal',
          description: 'Explore all 8 open-source GNU AGPLv3 applications.'
        },
        poll: null,
        image: '',
        isDemo: true,
        isLocal: false,
        createdAt: hrs(20)
      },
      {
        id: 'demo_post_2',
        channelHandle: '@vedic_science',
        channelName: 'Surya Siddhanta Circle',
        text: {
          en: 'Community Poll: Which educational topic should our next offline study module and Video Channel chapter series cover first? #Education #Science #Sanskrit',
          hi: 'समुदाय मतदान: हमारी अगली ऑफ़लाइन अध्ययन श्रृंखला और वीडियो मंच अध्याय किस विषय पर हों? #Education #Science #Sanskrit',
          sa: 'समुदाय-मतदानम्: अस्माकं अग्रिमा अध्ययन-शृङ्खला कस्मिन् विषये भवेत्? #Education #Science #Sanskrit'
        },
        likes: 76,
        reposts: 19,
        tags: ['#Education', '#Science', '#Sanskrit'],
        poll: {
          question: {
            en: 'Next community series topic?',
            hi: 'अगली श्रृंखला का विषय?',
            sa: 'अग्रिम-शृङ्खलायाः विषयः?'
          },
          options: [
            { label: { en: 'Classical Astronomy & Calendars', hi: 'खगोलशास्त्र एवं पञ्चाङ्ग गणित', sa: 'खगोलशास्त्रं पञ्चाङ्गञ्च' }, votes: 42 },
            { label: { en: 'Paninian Grammar & Computing', hi: 'पाणिनीय व्याकरण एवं संगणन', sa: 'पाणिनीय-व्याकरणं सङ्गणनञ्च' }, votes: 51 },
            { label: { en: 'Offline Web Engineering & WASM', hi: 'ऑफ़लाइन वेब अभियांत्रिकी व WASM', sa: 'ऑफ़लाइन-जाल-अभियान्त्रिकी' }, votes: 29 },
            { label: { en: 'Exam Study Strategies', hi: 'प्रतियोगी परीक्षा अध्ययन रणनीति', sa: 'परीक्षा-अध्ययन-कौशलम्' }, votes: 18 }
          ]
        },
        image: '',
        linkPreview: null,
        isDemo: true,
        isLocal: false,
        createdAt: hrs(8)
      },
      {
        id: 'demo_post_3',
        channelHandle: '@sanskrit_studio',
        channelName: 'Panini & Code',
        text: {
          en: 'Tip for tablet readers: tap the Theme icon in the top bar to switch into Grayscale High-Contrast mode. Borders and active states stay crisp even on monochrome or outdoor displays. #Accessibility #Typography #ShriSarvam',
          hi: 'टैबलेट पाठकों के लिए सुझाव: शीर्ष पट्टी में थीम बटन दबाकर ग्रेस्केल उच्च-कॉन्ट्रास्ट मोड चुनें। इसमें सभी बॉर्डर और बटन एकदम स्पष्ट रहते हैं। #Accessibility #Typography #ShriSarvam',
          sa: 'फलक-पाठकेभ्यः सूचनम्: शीर्ष-पट्टिकायां वर्ण-विधि-बटनेन धूसर-उच्चविभेद-विधिं चिनोतु। #Accessibility #Typography #ShriSarvam'
        },
        likes: 94,
        reposts: 21,
        tags: ['#Accessibility', '#Typography', '#ShriSarvam'],
        poll: null,
        image: '',
        linkPreview: null,
        isDemo: true,
        isLocal: false,
        createdAt: hrs(3)
      }
    ];

    const comments = [
      {
        id: 'demo_cmt_1',
        targetType: 'post',
        targetId: 'demo_post_1',
        parentId: null,
        authorName: 'Surya Siddhanta Circle',
        authorHandle: '@vedic_science',
        text: {
          en: 'Portable shri-feed.json hosting on GitHub Pages makes community publishing truly independent!',
          hi: 'GitHub Pages पर shri-feed.json होस्ट करने से समुदाय प्रकाशन वास्तव में स्वतंत्र हो जाता है!',
          sa: 'GitHub Pages इत्यत्र shri-feed.json स्थापनं प्रकाशनं स्वतन्त्रं करोति!'
        },
        isDemo: true,
        createdAt: hrs(17)
      },
      {
        id: 'demo_cmt_2',
        targetType: 'post',
        targetId: 'demo_post_1',
        parentId: 'demo_cmt_1',
        authorName: 'Panini & Code',
        authorHandle: '@sanskrit_studio',
        text: {
          en: 'Agreed — and the zero-algorithm chronological stream keeps discussions calm and thoughtful.',
          hi: 'सहमत — और एल्गोरिथ्म-रहित कालक्रम से संवाद शांत और विचारशील बना रहता है।',
          sa: 'सत्यम् — कालक्रमानुसार-प्रवाहेन संवादः शान्तः विचारशीलश्च भवति।'
        },
        isDemo: true,
        createdAt: hrs(15)
      },
      {
        id: 'demo_cmt_3',
        targetType: 'video',
        targetId: 'demo_vid_1',
        parentId: null,
        authorName: 'Panini & Code',
        authorHandle: '@sanskrit_studio',
        text: {
          en: 'Clean chapter timestamps and Grayscale contrast make this a pleasure to study on a 12-inch tablet.',
          hi: 'स्पष्ट अध्याय समय-चिह्न और ग्रेस्केल कॉन्ट्रास्ट के कारण 12-इंच टैबलेट पर अध्ययन अत्यंत सहज है।',
          sa: 'स्पष्ट-अध्याय-कालचिह्नानि धूसर-विभेदश्च अध्ययनं सरलं कुर्वन्ति।'
        },
        isDemo: true,
        createdAt: hrs(20)
      },
      {
        id: 'demo_cmt_4',
        targetType: 'clip',
        targetId: 'demo_clip_1',
        parentId: null,
        authorName: 'Surya Siddhanta Circle',
        authorHandle: '@vedic_science',
        text: {
          en: 'Love how fast the vertical scroll-snap feels with keyboard Up/Down arrows!',
          hi: 'कीबोर्ड ↑/↓ कुंजियों के साथ ऊर्ध्वाधर स्क्रॉल बहुत सहज चलता है!',
          sa: 'ऊर्ध्वाधर-चक्रणम् अतीव सरलं वर्तते!'
        },
        isDemo: true,
        createdAt: hrs(9)
      }
    ];

    const playlists = [
      {
        id: 'demo_pl_1',
        name: 'Shri Fundamentals',
        videoIds: ['demo_vid_1', 'demo_vid_4'],
        isDemo: true,
        createdAt: hrs(24)
      }
    ];

    return { channels, videos, clips, posts, comments, playlists };
  }

  async function seedIfNeeded() {
    const prefs = window.ShriDB.getPrefs();
    if (prefs.demoSeeded) return false;
    await loadDemo();
    return true;
  }

  async function loadDemo() {
    const data = buildSeedData();
    await Promise.all([
      window.ShriDB.bulkPut('channels', data.channels),
      window.ShriDB.bulkPut('videos', data.videos),
      window.ShriDB.bulkPut('clips', data.clips),
      window.ShriDB.bulkPut('posts', data.posts),
      window.ShriDB.bulkPut('comments', data.comments),
      window.ShriDB.bulkPut('playlists', data.playlists)
    ]);
    window.ShriDB.savePrefs({ demoSeeded: true });
  }

  async function clearDemo() {
    const stores = ['channels', 'videos', 'clips', 'posts', 'comments', 'playlists'];
    for (const store of stores) {
      const items = await window.ShriDB.getAll(store);
      for (const item of items) {
        if (item.isDemo) {
          await window.ShriDB.remove(store, item.id);
        }
      }
    }
    window.ShriDB.savePrefs({ demoSeeded: true });
  }

  /**
   * Procedural Canvas Stream Animator for offline demo playback
   * Gives smooth playable visuals, scrubbing, speed control, and chapter sync
   * without relying on any external video host or broken URL.
   */
  function createCanvasPlayer(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    const title = opts.title || 'Shri Sarvam';
    const symbol = opts.symbol || 'श्री';
    const palette = opts.palette || ['#D84315', '#5D1032'];
    const duration = Math.max(10, Number(opts.durationSec) || 120);
    const chapters = Array.isArray(opts.chapters) ? opts.chapters : [];

    let playing = false;
    let currentTime = Number(opts.startTime) || 0;
    let speed = Number(opts.speed) || 1;
    let rafId = null;
    let lastTs = 0;

    function getActiveChapter(t) {
      let current = null;
      for (const ch of chapters) {
        if (t >= ch.time) current = ch;
      }
      return current;
    }

    function drawFrame() {
      const w = canvas.width;
      const h = canvas.height;
      const isVertical = h > w;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, palette[0]);
      grad.addColorStop(1, palette[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Gentle breathing radial aura
      const pulse = 0.24 + 0.08 * Math.sin(currentTime * 1.4);
      const cx = w / 2;
      const cy = isVertical ? h * 0.37 : h * 0.42;
      const r = Math.min(w, h) * (isVertical ? 0.29 : 0.28);
      const rad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 2.1);
      rad.addColorStop(0, `rgba(255, 213, 79, ${pulse})`);
      rad.addColorStop(1, 'rgba(255, 213, 79, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Rotating geometric mandala arcs
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(currentTime * 0.22);
      ctx.strokeStyle = 'rgba(255, 213, 79, 0.36)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, r, a, a + 0.58);
        ctx.stroke();
      }
      ctx.rotate(-currentTime * 0.38);
      ctx.strokeStyle = 'rgba(255, 248, 225, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Center emblem
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(r * 0.66)}px "Noto Serif Devanagari", Georgia, serif`;
      ctx.fillStyle = '#FFF8E1';
      ctx.fillText(symbol, cx, cy + 4);

      if (!isVertical) {
        ctx.font = `700 ${Math.round(w * 0.032)}px "Noto Serif Devanagari", Georgia, serif`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(title.length > 52 ? `${title.slice(0, 50)}…` : title, cx, h * 0.74);

        const ch = getActiveChapter(currentTime);
        if (ch) {
          ctx.font = `600 ${Math.round(w * 0.021)}px "Noto Sans Devanagari", sans-serif`;
          ctx.fillStyle = '#FFD54F';
          ctx.fillText(window.ShriI18n.pick(ch.label), cx, h * 0.82);
        }

        // Progress bar inside canvas
        const barW = w * 0.72;
        const barX = (w - barW) / 2;
        const barY = h * 0.9;
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(barX, barY, barW, 5);
        ctx.fillStyle = '#FFD54F';
        ctx.fillRect(barX, barY, barW * Math.min(1, currentTime / duration), 5);
      }

      // Subtle animated waveform dots
      const dots = 12;
      const dotSpacing = Math.min(24, w * 0.035);
      const startX = cx - ((dots - 1) * dotSpacing) / 2;
      const waveY = isVertical ? h * 0.64 : h * 0.945;
      ctx.fillStyle = 'rgba(255, 213, 79, 0.68)';
      for (let i = 0; i < dots; i++) {
        const amp = playing ? 3 + 7 * Math.abs(Math.sin(currentTime * 3.1 + i * 0.55)) : 2.5;
        ctx.fillRect(startX + i * dotSpacing - 2, waveY - amp / 2, 4, amp);
      }
    }

    function tick(ts) {
      if (!playing) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.25, (ts - lastTs) / 1000) * speed;
      lastTs = ts;
      currentTime += dt;
      if (currentTime >= duration) {
        if (opts.loop) {
          currentTime = 0;
        } else {
          currentTime = duration;
          playing = false;
        }
      }
      drawFrame();
      if (typeof opts.onTimeUpdate === 'function') opts.onTimeUpdate(currentTime, duration);
      if (playing) rafId = requestAnimationFrame(tick);
    }

    drawFrame();

    return {
      play() {
        if (playing) return;
        playing = true;
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      },
      pause() {
        playing = false;
        if (rafId) cancelAnimationFrame(rafId);
      },
      toggle() {
        if (playing) this.pause(); else this.play();
        return playing;
      },
      seek(sec) {
        currentTime = Math.max(0, Math.min(duration, Number(sec) || 0));
        drawFrame();
        if (typeof opts.onTimeUpdate === 'function') opts.onTimeUpdate(currentTime, duration);
      },
      setSpeed(s) {
        speed = Math.max(0.5, Math.min(2, Number(s) || 1));
      },
      getCurrentTime: () => currentTime,
      getDuration: () => duration,
      isPlaying: () => playing,
      destroy() {
        playing = false;
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  return { makePosterSvg, seedIfNeeded, loadDemo, clearDemo, createCanvasPlayer };
})();
