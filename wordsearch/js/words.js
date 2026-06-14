'use strict';

const WORD_THEMES = {
  doga: {
    id: 'doga',
    name: 'Doğa',
    icon: '🌿',
    primaryColor: '#2d6a4f',
    secondaryColor: '#52b788',
    accentColor: '#95d5b2',
    bgGradient: 'linear-gradient(135deg, #081c15 0%, #1b4332 50%, #2d6a4f 100%)',
    description: 'Doğanın güzelliklerini keşfet',
    words: [
      'KAR', 'TAŞ', 'SU', 'GÖL', 'DAĞ', 'DENİZ', 'ORMAN', 'BULUT',
      'NEHIR', 'RÜZGAR', 'YAĞMUR', 'GÜNEŞ', 'FIRTINA', 'ÇIÇEK', 'YAPRAK',
      'TOPRAK', 'BAHAR', 'ŞELALE', 'MAĞARA', 'ÇAYIR'
    ]
  },
  hayvanlar: {
    id: 'hayvanlar',
    name: 'Hayvanlar',
    icon: '🐾',
    primaryColor: '#8b4513',
    secondaryColor: '#cd853f',
    accentColor: '#daa520',
    bgGradient: 'linear-gradient(135deg, #1a0800 0%, #3d1a00 50%, #7b3f00 100%)',
    description: 'Vahşi doğanın sakinleri',
    words: [
      'AT', 'İT', 'KUŞ', 'KEDİ', 'KÖPEK', 'ASLAN', 'KAPLAN', 'FİL',
      'KARTAL', 'MAYMUN', 'ZÜRAFA', 'PENGUEN', 'KIRPI', 'TILKI', 'KURT',
      'AYI', 'GEYİK', 'SINCAP', 'TAVŞAN', 'YUNUS'
    ]
  },
  spor: {
    id: 'spor',
    name: 'Spor',
    icon: '⚽',
    primaryColor: '#003566',
    secondaryColor: '#0077b6',
    accentColor: '#00b4d8',
    bgGradient: 'linear-gradient(135deg, #001219 0%, #001d3d 50%, #003566 100%)',
    description: 'Spor dünyasını fethet',
    words: [
      'TOP', 'GOL', 'FUTBOL', 'TENİS', 'YÜZME', 'KOŞU', 'VOLEYBOL',
      'BASKETBOL', 'GÜREŞ', 'BOKS', 'JUDO', 'BİSİKLET', 'OKÇULUK', 'KAYAK',
      'DAĞCILIK', 'KÜREK', 'GİMNASTİK', 'YELKEN', 'ATLETİZM', 'RAGBI'
    ]
  },
  teknoloji: {
    id: 'teknoloji',
    name: 'Teknoloji',
    icon: '💻',
    primaryColor: '#4a0e8f',
    secondaryColor: '#7b2fff',
    accentColor: '#c77dff',
    bgGradient: 'linear-gradient(135deg, #03001c 0%, #10002b 50%, #240046 100%)',
    description: 'Dijital dünyanın kapıları',
    words: [
      'KOD', 'BİT', 'VERİ', 'YAZILIM', 'İNTERNET', 'BULUT', 'ROBOT',
      'SİNYAL', 'EKRAN', 'BELLEK', 'İŞLEMCİ', 'SUNUCU', 'GÜVENLİK',
      'DONANIM', 'YAZICI', 'TARAYICI', 'TABLET', 'AĞLAR', 'YAPAY', 'ŞİFRE'
    ]
  },
  yemek: {
    id: 'yemek',
    name: 'Yiyecekler',
    icon: '🍕',
    primaryColor: '#9d0208',
    secondaryColor: '#e85d04',
    accentColor: '#f48c06',
    bgGradient: 'linear-gradient(135deg, #240000 0%, #6a040f 50%, #9d0208 100%)',
    description: 'Türk mutfağının lezzetleri',
    words: [
      'EKMEK', 'PİLAV', 'ÇORBA', 'BÖREK', 'KEBAP', 'BAKLAVA', 'KÖFTE',
      'DOLMA', 'CACIK', 'AYRAN', 'HELVA', 'KADAYIF', 'LAHMACUN', 'MANTI',
      'PİDE', 'GÖZLEME', 'SİMİT', 'LOKUM', 'MUHALLEBI', 'SARMA'
    ]
  },
  cografya: {
    id: 'cografya',
    name: 'Coğrafya',
    icon: '🌍',
    primaryColor: '#005f73',
    secondaryColor: '#0a9396',
    accentColor: '#94d2bd',
    bgGradient: 'linear-gradient(135deg, #001219 0%, #005f73 50%, #0a9396 100%)',
    description: 'Türkiyenin güzel şehirleri',
    words: [
      'ISTANBUL', 'ANKARA', 'İZMİR', 'ANTALYA', 'BURSA', 'ADANA', 'KONYA',
      'SAMSUN', 'TRABZON', 'ERZURUM', 'KAYSERİ', 'MALATYA', 'DIYARBAKIR',
      'MERSIN', 'KOCAELİ', 'ESKİŞEHİR', 'GAZIANTEP', 'MARDIN', 'SINOP', 'RIZE'
    ]
  },
  muzik: {
    id: 'muzik',
    name: 'Müzik',
    icon: '🎵',
    primaryColor: '#6d023a',
    secondaryColor: '#c9184a',
    accentColor: '#ff4d6d',
    bgGradient: 'linear-gradient(135deg, #1a0010 0%, #6d023a 50%, #800f5c 100%)',
    description: 'Müziğin büyülü dünyası',
    words: [
      'GİTAR', 'PİYANO', 'KİMAN', 'FLÜT', 'DAVUL', 'BATERI', 'BAĞLAMA',
      'SAKSAFON', 'TROMPET', 'KLARİNET', 'VİYOLA', 'TROMBON', 'MANDOLIN',
      'KANUN', 'UDU', 'NOTA', 'MELODI', 'RİTİM', 'AKOR', 'OKTAV'
    ]
  },
  bilim: {
    id: 'bilim',
    name: 'Bilim',
    icon: '🔬',
    primaryColor: '#004e89',
    secondaryColor: '#1a759f',
    accentColor: '#52b69a',
    bgGradient: 'linear-gradient(135deg, #001a2c 0%, #004e89 50%, #1a759f 100%)',
    description: 'Bilimin sonsuz evreni',
    words: [
      'ATOM', 'HÜCRE', 'GEN', 'DNA', 'KİMYA', 'FİZİK', 'BİYOLOJİ', 'ELEMENT',
      'ENERJİ', 'ELEKTRON', 'PROTON', 'MOLEKÜL', 'MADDE', 'IŞIK', 'ISI',
      'KUVVET', 'HIZ', 'KÜTLe', 'YÖRÜNGE', 'EVREN'
    ]
  },
  sinema: {
    id: 'sinema',
    name: 'Sinema',
    icon: '🎬',
    primaryColor: '#3a0ca3',
    secondaryColor: '#7209b7',
    accentColor: '#f72585',
    bgGradient: 'linear-gradient(135deg, #10002b 0%, #3a0ca3 50%, #560bad 100%)',
    description: 'Yedinci sanatın dünyası',
    words: [
      'FİLM', 'AKTÖR', 'YÖNETMEN', 'SENARYO', 'SAHNE', 'KARAKTER', 'FRAGMAN',
      'AFİŞ', 'KAMERA', 'KURGU', 'EFEKT', 'KOSTÜM', 'DEKOR', 'DUBLAJ',
      'OSCAR', 'OYUNCU', 'YAPIMCI', 'GALASI', 'JÜRI', 'ÖDÜL'
    ]
  },
  tarih: {
    id: 'tarih',
    name: 'Tarih',
    icon: '🏛️',
    primaryColor: '#7c4a03',
    secondaryColor: '#b07d2a',
    accentColor: '#e0a458',
    bgGradient: 'linear-gradient(135deg, #1a0a00 0%, #603813 50%, #7d4e1f 100%)',
    description: 'Osmanlıdan Cumhuriyete',
    words: [
      'SULTAN', 'KALE', 'SAVAŞ', 'ZAFER', 'ORDU', 'DEVRIM', 'MECLİS',
      'ANAYASA', 'CUMHURIYET', 'OSMALI', 'SELÇUKlU', 'BİZANS', 'HİTİT',
      'ÇANAKKALE', 'KURTULUŞ', 'BAĞIMSIZLIK', 'İMPARATOR', 'SEFERI', 'HÜKÜMDAR', 'TUĞRA'
    ]
  }
};

const DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'Kolay',
    icon: '🟢',
    gridSize: 10,
    wordCount: 8,
    timeLimit: 600,
    scoreMultiplier: 1,
    description: 'Yatay & dikey, 8 kelime',
    detail: '10×10 ızgara, 10 dakika'
  },
  medium: {
    id: 'medium',
    name: 'Orta',
    icon: '🟡',
    gridSize: 15,
    wordCount: 12,
    timeLimit: 480,
    scoreMultiplier: 1.5,
    description: 'Tüm yönler, 12 kelime',
    detail: '15×15 ızgara, 8 dakika'
  },
  hard: {
    id: 'hard',
    name: 'Zor',
    icon: '🟠',
    gridSize: 20,
    wordCount: 16,
    timeLimit: 360,
    scoreMultiplier: 2.0,
    description: 'Tüm yönler + ters, 16 kelime',
    detail: '20×20 ızgara, 6 dakika'
  },
  expert: {
    id: 'expert',
    name: 'Uzman',
    icon: '🔴',
    gridSize: 25,
    wordCount: 20,
    timeLimit: 240,
    scoreMultiplier: 3.0,
    description: 'Maksimum zorluk, 20 kelime',
    detail: '25×25 ızgara, 4 dakika'
  }
};

const HIGHLIGHT_COLORS = [
  { bg: 'rgba(255,107,107,0.7)', text: '#fff', border: '#ff6b6b' },
  { bg: 'rgba(78,205,196,0.7)',  text: '#fff', border: '#4ecdc4' },
  { bg: 'rgba(69,183,209,0.7)',  text: '#fff', border: '#45b7d1' },
  { bg: 'rgba(150,206,180,0.7)', text: '#fff', border: '#96ceb4' },
  { bg: 'rgba(255,234,167,0.8)', text: '#333', border: '#ffeaa7' },
  { bg: 'rgba(221,160,221,0.7)', text: '#fff', border: '#dda0dd' },
  { bg: 'rgba(152,216,200,0.7)', text: '#fff', border: '#98d8c8' },
  { bg: 'rgba(247,220,111,0.8)', text: '#333', border: '#f7dc6f' },
  { bg: 'rgba(187,143,206,0.7)', text: '#fff', border: '#bb8fce' },
  { bg: 'rgba(133,193,233,0.7)', text: '#fff', border: '#85c1e9' },
  { bg: 'rgba(240,178,122,0.7)', text: '#fff', border: '#f0b27a' },
  { bg: 'rgba(130,224,170,0.7)', text: '#fff', border: '#82e0aa' },
  { bg: 'rgba(241,148,138,0.7)', text: '#fff', border: '#f1948a' },
  { bg: 'rgba(174,214,241,0.7)', text: '#333', border: '#aed6f1' },
  { bg: 'rgba(169,223,191,0.7)', text: '#333', border: '#a9dfbf' }
];

const TR_ALPHABET = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
