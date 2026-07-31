export interface SongArtist {
  id: string;
  nameEn: string;
  nameSi: string;
  role: 'PRIMARY' | 'FEATURED' | 'COMPOSER' | 'LYRICIST' | 'PRODUCER';
  avatarUrl: string;
  slug: string;
}

export interface Annotation {
  id: string;
  lineIndex: number;
  startChar: number;
  endChar: number;
  selectedText: string;
  author: string;
  explanation: string;
  verified: boolean;
  upvotes: number;
}

export interface KaraokeLine {
  timeMs: number;
  textSi: string;
  textEn: string;
  durationMs: number;
}

export interface Song {
  id: string;
  slug: string;
  titleEn: string;
  titleSi: string;
  titleTa?: string;
  language: 'SINHALA' | 'TAMIL' | 'ENGLISH' | 'MIXED';
  releaseYear: number;
  durationSec: number;
  keySignature: string;
  tempoBpm: number;
  coverUrl: string;
  artists: SongArtist[];
  composers: SongArtist[];
  lyricists: SongArtist[];
  album?: {
    titleEn: string;
    titleSi: string;
    coverUrl: string;
  };
  genre: string;
  moods: string[];
  storyBehind: string;
  spotifyUrl: string;
  youtubeUrl: string;
  appleMusicUrl: string;
  viewsCount: number;
  rating: number;
  lyrics: {
    sinhala: string;
    romanized: string;
    english: string;
    meaningSummary: string;
  };
  karaokeLines: KaraokeLine[];
  annotations: Annotation[];
  chordPro: string;
  suggestedCapo: number;
  audioUrl?: string;
}

export interface ArtistProfile {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  nameTa?: string;
  primaryRole: 'Singer' | 'Composer' | 'Lyricist' | 'Multi-instrumentalist';
  biography: string;
  photoUrl: string;
  coverPhotoUrl: string;
  birthYear: number;
  deathYear?: number;
  isVerified: boolean;
  awards: string[];
  popularSongsCount: number;
  monthlyListeners: string;
  aiSummary: string;
  genres: string[];
  socialLinks: {
    spotify?: string;
    youtube?: string;
    instagram?: string;
    wikipedia?: string;
  };
}

export interface EncyclopediaArticle {
  id: string;
  slug: string;
  titleEn: string;
  titleSi: string;
  category: 'Genre' | 'Instrument' | 'Era' | 'History' | 'Studio';
  excerpt: string;
  content: string;
  imageUrl: string;
  readTimeMinutes: number;
  author: string;
  publishedDate: string;
  keyTakeaways: string[];
}

export const MOCK_ARTISTS: ArtistProfile[] = [
  {
    id: "art-1",
    slug: "pandith-w-d-amaradeva",
    nameEn: "Pandith W. D. Amaradeva",
    nameSi: "පණ්ඩිත් ඩබ්ලිව්. ඩී. අමරදේව",
    primaryRole: "Singer",
    biography: "Deshamanya Pandit Wannakuwatta Waduge Don Amaradeva (1927–2016) was a Sri Lankan vocalist, violinist and composer. Primarily using traditional instruments like sitars, tablas and harmoniums, Amaradeva incorporated Sinhala folk music with Indian classical ragas into his work.",
    photoUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80",
    coverPhotoUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200&auto=format&fit=crop&q=80",
    birthYear: 1927,
    deathYear: 2016,
    isVerified: true,
    awards: ["Padma Shri (India)", "Ramon Magsaysay Award", "Deshamanya Title"],
    popularSongsCount: 450,
    monthlyListeners: "850K",
    aiSummary: "Pioneer of modern Sri Lankan Sarala Gee and Classical Indian-Sinhala fusion music. Celebrated as the Maestro of Sri Lankan classical vocals.",
    genres: ["Sarala Gee", "Classical", "Folk Fusion"],
    socialLinks: {
      spotify: "https://spotify.com",
      wikipedia: "https://en.wikipedia.org/wiki/W._D._Amaradeva"
    }
  },
  {
    id: "art-2",
    slug: "kasun-kalhara",
    nameEn: "Kasun Kalhara",
    nameSi: "කසුන් කල්හාර",
    primaryRole: "Singer",
    biography: "Kasun Kalhara Jayawardena is a prominent Sri Lankan musician, singer, and composer who revolutionized contemporary Sinhala pop and classical crossover in the early 2000s.",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80",
    coverPhotoUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80",
    birthYear: 1980,
    isVerified: true,
    awards: ["Derana Music Video Award for Best Vocalist", "Raigam Tele'es Best Music Director"],
    popularSongsCount: 120,
    monthlyListeners: "620K",
    aiSummary: "Modern icon known for expansive vocal range, symphonic orchestrations, and emotional romantic ballads.",
    genres: ["Contemporary Pop", "Symphonic Rock", "Sarala Gee"],
    socialLinks: {
      youtube: "https://youtube.com",
      instagram: "https://instagram.com"
    }
  },
  {
    id: "art-3",
    slug: "victor-ratnayake",
    nameEn: "Victor Ratnayake",
    nameSi: "වික්ටර් රත්නායක",
    primaryRole: "Composer",
    biography: "Victor Ratnayake is a legendary Sri Lankan singer, composer, and conductor who gained timeless popularity through his live concert series 'SA', which ran for over 1,450 shows worldwide.",
    photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&auto=format&fit=crop&q=80",
    coverPhotoUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80",
    birthYear: 1942,
    isVerified: true,
    awards: ["SA Concert Series Legend Award", "Presidents Gold Award"],
    popularSongsCount: 380,
    monthlyListeners: "710K",
    aiSummary: "Pioneer of live musical storytelling in Sri Lanka with unmatched vocal resonance and melodic versatility.",
    genres: ["Sarala Gee", "Light Classical"],
    socialLinks: {
      spotify: "https://spotify.com"
    }
  },
  {
    id: "art-4",
    slug: "senaka-batagoda",
    nameEn: "Senaka Batagoda",
    nameSi: "සෙනක බටගොඩ",
    primaryRole: "Singer",
    biography: "Senaka Batagoda is a celebrated Sri Lankan vocalist and composer revered for his soulful raspy voice, introspective folk-rock compositions, and timeless hits like 'Api Kawruda', 'Senasuma', 'Wayanna', and 'Res Vihidena'.",
    photoUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80",
    coverPhotoUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80",
    birthYear: 1968,
    isVerified: true,
    awards: ["Derana Music Award for Best Male Vocalist", "Youth Choice Rock Icon Award"],
    popularSongsCount: 85,
    monthlyListeners: "950K",
    aiSummary: "Iconic Sri Lankan folk-rock balladeer renowned for philosophical anthems exploring life, time, and human existence.",
    genres: ["Folk Rock", "Contemporary Pop"],
    socialLinks: {
      spotify: "https://spotify.com",
      youtube: "https://youtube.com"
    }
  },
  {
    id: "art-5",
    slug: "yohani",
    nameEn: "Yohani",
    nameSi: "යොහානි දිල්රූකා",
    primaryRole: "Singer",
    biography: "Yohani Dilrooka de Silva is a Sri Lankan singer, songwriter, rapper, and record producer. Known as the 'Rap Princess' of Sri Lanka, she achieved global viral fame with 'Manike Mage Hithe', accumulating over 250M+ views worldwide.",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80",
    coverPhotoUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80",
    birthYear: 1993,
    isVerified: true,
    awards: ["Global Trending Music Award", "YouTube Gold Creator Button", "Derana Music Video Icon"],
    popularSongsCount: 42,
    monthlyListeners: "1.8M",
    aiSummary: "Global crossover icon who popularized Sinhala contemporary music across 50+ countries with viral acoustic pop hit 'Manike Mage Hithe'.",
    genres: ["Contemporary Pop", "Baila Crossover"],
    socialLinks: {
      spotify: "https://open.spotify.com",
      youtube: "https://youtube.com",
      instagram: "https://instagram.com"
    }
  }
];

export const MOCK_SONGS: Song[] = [
  {
    id: "song-1",
    slug: "nim-him-sewwa",
    titleEn: "Nim Him Sewwa",
    titleSi: "නිම් හිම් සෙවූ මා සසල ආදරේ",
    language: "SINHALA",
    releaseYear: 1978,
    durationSec: 254,
    keySignature: "Em",
    tempoBpm: 72,
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80",
    artists: [
      { id: "art-1", nameEn: "Pandith W. D. Amaradeva", nameSi: "පණ්ඩිත් ඩබ්ලිව්. ඩී. අමරදේව", role: "PRIMARY", avatarUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80", slug: "pandith-w-d-amaradeva" }
    ],
    composers: [
      { id: "art-1", nameEn: "Pandith W. D. Amaradeva", nameSi: "පණ්ඩිත් ඩබ්ලිව්. ඩී. අමරදේව", role: "COMPOSER", avatarUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80", slug: "pandith-w-d-amaradeva" }
    ],
    lyricists: [
      { id: "art-lyr-1", nameEn: "Mahagama Sekara", nameSi: "මහගම සේකර", role: "LYRICIST", avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80", slug: "mahagama-sekara" }
    ],
    album: {
      titleEn: "Sarala Gee Volume 1",
      titleSi: "සරල ගී 1 වන වෙළුම",
      coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80"
    },
    genre: "Sarala Gee",
    moods: ["Nostalgic", "Poetic", "Romantic", "Melancholic"],
    storyBehind: "Written by the iconic poet Mahagama Sekara during his hospital stay in 1976, 'Nim Him Sewwa' explores the boundless search for true spiritual love across life cycles. Amaradeva composed the melody overnight using a Hindustani Raag Yaman base.",
    spotifyUrl: "https://open.spotify.com",
    youtubeUrl: "https://youtube.com/watch?v=demo",
    appleMusicUrl: "https://music.apple.com",
    audioUrl: "/audio/nim-him-sewwa.mp3",
    viewsCount: 1420500,
    rating: 4.95,
    lyrics: {
      sinhala: `නිම් හිම් සෙවූ මා සසල ආදරේ
නෙතින් නෙත බල බලා ඉමු අපි අපේම ලෝකයේ...

සරාගී මහද ගී ගයා
සදාතන පෙම් සිහින මවා
හදේ රන් දොර අරින්න මා
මගේ ආදර කුමරියේ...

නිම් හිම් සෙවූ මා සසල ආදරේ...

ප්‍රාර්ථනා පිපෙන මේ නගරයේ
සිහින කුසුම් ඉහිරී තියේ
සිතින් සිත යා කෙරෙන නදී
සදා ගලාවී ආදරේ...`,
      romanized: `Nim him sewwa ma sasala aadare
Nethin netha bala bala imu api apema lokaye...

Saraagee mahada gee gayaa
Sadaathana pem sihina mawaa
Hade ran dora arinna maa
Mage aadara kumariye...

Nim him sewwa ma sasala aadare...

Praarthana pipena me nagaraye
Sihina kusum ihiree thiye
Sithin sitha yaa kerena nadee
Sadaa galaavee aadare...`,
      english: `Searching for the endless boundaries of my restless love,
Let us gaze into each other's eyes in our own private world...

Singing passionate melodies of the heart,
Weaving eternal dreams of affection,
Open the golden door of my heart,
My beloved princess...`,
      meaningSummary: "A lyrical meditation on spiritual unity, eternal devotion, and transcending earthly boundaries through unconditional love."
    },
    karaokeLines: [
      { timeMs: 0, textSi: "නිම් හිම් සෙවූ මා සසල ආදරේ", textEn: "Nim him sewwa ma sasala aadare", durationMs: 4500 },
      { timeMs: 4600, textSi: "නෙතින් නෙත බල බලා ඉමු අපි අපේම ලෝකයේ...", textEn: "Nethin netha bala bala imu api apema lokaye...", durationMs: 5200 },
      { timeMs: 10000, textSi: "සරාගී මහද ගී ගයා", textEn: "Saraagee mahada gee gayaa", durationMs: 4000 },
      { timeMs: 14200, textSi: "සදාතන පෙම් සිහින මවා", textEn: "Sadaathana pem sihina mawaa", durationMs: 4100 },
      { timeMs: 18500, textSi: "හදේ රන් දොර අරින්න මා", textEn: "Hade ran dora arinna maa", durationMs: 3900 },
      { timeMs: 22500, textSi: "මගේ ආදර කුමරියේ...", textEn: "Mage aadara kumariye...", durationMs: 4200 }
    ],
    annotations: [
      {
        id: "ann-1",
        lineIndex: 0,
        startChar: 0,
        endChar: 11,
        selectedText: "නිම් හිම් සෙවූ",
        author: "Dr. K. Jayasundara",
        explanation: "'Nim Him' translates literally to borders or horizons. 'Nim Him Sewwa' implies seeking the limitless scope of soulmate love.",
        verified: true,
        upvotes: 142
      }
    ],
    chordPro: `{title: Nim Him Sewwa}
{key: Em}
{tempo: 72}

[Em]නිම් හිම් සෙවූ මා [D]සසල ආ[Em]දරේ
නෙ[Am]තින් නෙත බල බලා ඉමු [D]අපි අපේම [Em]ලෝකයේ

[Em]සරාගී [G]මහද ගී [C]ගයා
සදාතන [D]පෙම් සිහින ම[Em]වා
හ[Em]දේ රන් දොර අ[Am]රින්න මා
ම[D]ගේ ආදර කු[Em]මරියි`,
    suggestedCapo: 0
  },
  {
    id: "song-2",
    slug: "oba-ma-hamuwuna",
    titleEn: "Oba Ma Hamuwuna",
    titleSi: "ඔබ මා හමුවුනා මේ තරම් සිතින්",
    language: "SINHALA",
    releaseYear: 2004,
    durationSec: 280,
    keySignature: "Am",
    tempoBpm: 84,
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
    artists: [
      { id: "art-2", nameEn: "Kasun Kalhara", nameSi: "කසුන් කල්හාර", role: "PRIMARY", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80", slug: "kasun-kalhara" }
    ],
    composers: [
      { id: "art-2", nameEn: "Kasun Kalhara", nameSi: "කසුන් කල්හාර", role: "COMPOSER", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80", slug: "kasun-kalhara" }
    ],
    lyricists: [
      { id: "art-lyr-2", nameEn: "Wasantha Kumara Cobawaka", nameSi: "වසන්ත කුමාර කොබවක", role: "LYRICIST", avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80", slug: "wasantha-kumara" }
    ],
    album: {
      titleEn: "Radical Premaya",
      titleSi: "රැඩිකල් ප්‍රේමය",
      coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80"
    },
    genre: "Contemporary Pop",
    moods: ["Romantic", "Passionate", "Symphonic", "Soulful"],
    storyBehind: "Featured on Kasun Kalhara's groundbreaking album 'Radical Premaya', this track redefined modern Sri Lankan ballad composition with cinematic strings and vocal layering.",
    spotifyUrl: "https://open.spotify.com",
    youtubeUrl: "https://youtube.com/watch?v=kasun",
    appleMusicUrl: "https://music.apple.com",
    audioUrl: "/audio/oba-ma-hamuwuna.mp3",
    viewsCount: 2980100,
    rating: 4.98,
    lyrics: {
      sinhala: `ඔබ මා හමුවුනා මේ තරම් සිතින්
වෙන්වී යන්නට නොහැකී මෙසේ...

සිහින ගඟක් අස අසලම හිඳී
සිසිල ලබා දෙයි සිතුවිලි නිවී
ඔබගේ ආදර හැඟුම් ගඟේ
මා ගිලී යයි මේ රාත්‍රියේ...`,
      romanized: `Oba ma hamuwuna me tharam sithin
Wenwee yannata nohaeki mese...

Sihina gagak asa asalama hindee
Sisila laba dei sithuwili nivee
Obage aadara haeum gage
Maa gilee yai me raathriye...`,
      english: `You met me with such deep affection in your heart,
It is impossible for us to part like this...

Sitting right beside a river of dreams,
Cooling down every restless thought,
In the river of your affectionate feelings,
I drown peacefully tonight...`,
      meaningSummary: "An expressive ballad capturing the profound solace found when two kindred spirits connect deeply."
    },
    karaokeLines: [
      { timeMs: 0, textSi: "ඔබ මා හමුවුනා මේ තරම් සිතින්", textEn: "Oba ma hamuwuna me tharam sithin", durationMs: 4800 },
      { timeMs: 5000, textSi: "වෙන්වී යන්නට නොහැකී මෙසේ...", textEn: "Wenwee yannata nohaeki mese...", durationMs: 5100 }
    ],
    annotations: [],
    chordPro: `{title: Oba Ma Hamuwuna}
{key: Am}
{tempo: 84}

[Am]ඔබ මා හමුවුනා [G]මේ තරම් [Am]සිතින්
වෙන්වී [C]යන්නට නොහැ[G]කී මෙ[Am]සේ

[F]සිහින ගඟක් අස [G]අසලම හිඳී
[C]සිසිල ලබා දෙයි [E]සිතුවිලි නිවී`,
    suggestedCapo: 2
  },
  {
    id: "song-3",
    slug: "senakadagala-nuwarata",
    titleEn: "Senakadagala Nuwarata",
    titleSi: "සෙනකඩගල නුවරට අහස කළුවෙලා",
    language: "SINHALA",
    releaseYear: 1982,
    durationSec: 230,
    keySignature: "Dm",
    tempoBpm: 76,
    coverUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80",
    artists: [
      { id: "art-3", nameEn: "Victor Ratnayake", nameSi: "වික්ටර් රත්නායක", role: "PRIMARY", avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80", slug: "victor-ratnayake" }
    ],
    composers: [
      { id: "art-3", nameEn: "Victor Ratnayake", nameSi: "වික්ටර් රත්නායක", role: "COMPOSER", avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80", slug: "victor-ratnayake" }
    ],
    lyricists: [
      { id: "art-lyr-3", nameEn: "Premakeerthi de Alwis", nameSi: "ප්‍රේමකීර්ති ද අල්විස්", role: "LYRICIST", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80", slug: "premakeerthi-de-alwis" }
    ],
    album: {
      titleEn: "SA Live Concert Classics",
      titleSi: "සා සජීවී ගී එකතුව",
      coverUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=400&auto=format&fit=crop&q=80"
    },
    genre: "Sarala Gee",
    moods: ["Melancholic", "Rainy", "Poetic"],
    storyBehind: "Penned by Premakeerthi de Alwis during a heavy downpour overlooking the Kandy Lake, comparing gathering storm clouds to unspoken heartbreak.",
    spotifyUrl: "https://open.spotify.com",
    youtubeUrl: "https://youtube.com",
    appleMusicUrl: "https://music.apple.com",
    audioUrl: "/audio/senakadagala-nuwarata.mp3",
    viewsCount: 1890000,
    rating: 4.92,
    lyrics: {
      sinhala: `සෙනකඩගල නුවරට අහස කළුවෙලා
වැස්ස හෙමින් වැටෙනවා නුවර වැව පුරා...

නුවර අහසෙ වලාකුළු මගෙ සිතටත් එබෙනවා
නුඹ නැති මේ නගරයේ මට පාලු හිතෙනවා...`,
      romanized: `Senakadagala nuwarata ahasa kaluwela
Waessa hemin waetenawa nuwara waewa pura...

Nuwara ahase walaakulu mage sithatath ebenawa
Numba naethi me nagaraye mata paalu hithenawa...`,
      english: `Dark clouds hover above the historic city of Kandy,
Soft rain patters gently across the surface of Kandy Lake...

The clouds over Kandy peek right into my soul,
In this city without you, I feel a deep loneliness...`,
      meaningSummary: "An evocative atmospheric song blending the natural beauty of rainy Kandy with emotional longing."
    },
    karaokeLines: [
      { timeMs: 0, textSi: "සෙනකඩගල නුවරට අහස කළුවෙලා", textEn: "Senakadagala nuwarata ahasa kaluwela", durationMs: 4600 },
      { timeMs: 4800, textSi: "වැස්ස හෙමින් වැටෙනවා නුවර වැව පුරා...", textEn: "Waessa hemin waetenawa nuwara waewa pura...", durationMs: 5000 }
    ],
    annotations: [],
    chordPro: `{title: Senakadagala Nuwarata}
{key: Dm}
{tempo: 76}

[Dm]සෙනකඩගල නුවරට [C]අහස කළු[Dm]වෙලා
වැස්ස හෙමින් වැටෙනවා [C]නුවර වැව පු[Dm]රා`,
    suggestedCapo: 1
  },
  {
    id: "song-4",
    slug: "api-kawruda",
    titleEn: "Api Kawruda",
    titleSi: "අපි කවුරුද",
    language: "SINHALA",
    releaseYear: 2010,
    durationSec: 245,
    keySignature: "G",
    tempoBpm: 88,
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
    artists: [
      { id: "art-4", nameEn: "Senaka Batagoda", nameSi: "සෙනක බටගොඩ", role: "PRIMARY", avatarUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80", slug: "senaka-batagoda" }
    ],
    composers: [
      { id: "art-4", nameEn: "Senaka Batagoda", nameSi: "සෙනක බටගොඩ", role: "COMPOSER", avatarUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80", slug: "senaka-batagoda" }
    ],
    lyricists: [
      { id: "art-4", nameEn: "Senaka Batagoda", nameSi: "සෙනක බටගොඩ", role: "LYRICIST", avatarUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80", slug: "senaka-batagoda" }
    ],
    album: {
      titleEn: "Api Kawruda Single Collection",
      titleSi: "අපි කවුරුද විශේෂ ගී එකතුව",
      coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80"
    },
    genre: "Folk Rock",
    moods: ["Introspective", "Philosophical", "Soulful", "Energetic"],
    storyBehind: "Released in 2010, 'Api Kawruda' became an instant legendary anthem in Sri Lanka. Blending acoustic guitar strumming with Senaka Batagoda's distinct raspy vocals, the song asks timeless questions about human identity, nature, and existence.",
    spotifyUrl: "https://open.spotify.com",
    youtubeUrl: "https://youtube.com/watch?v=api-kawruda",
    appleMusicUrl: "https://music.apple.com",
    audioUrl: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a815a3.mp3?filename=acoustic-guitar-loop-103896.mp3",
    viewsCount: 4250000,
    rating: 4.99,
    lyrics: {
      sinhala: `සී සී කඩ විසිරුණු සිතිවිලි
දිය බුබුලේ නලියන පෙණ කැටි වාගේ නැතිවැ
හුදකලාවෙ තනිවී සිටියම
සිහින ආකරේ කට වැටුනා වගේ නිමක් නෑ

මොහොතින් මොහොතට ගෙවෙනා කාලය
දැනෙනවා කාටත් එක විදියට
ගිනියම් ඉර සඳ සිසිලස
අතරේ හොයනව හොයනවා මේ අපි කවුරුද
ගී ඇති ලොව සිතුවම් කල
අතරේ අහනව බලනවා මේ අපි කවුරුද

ඉර බැස යන ගොම්මන් යාමේ
තරු එක දෙක දිලිසෙන කළු ආකාසේ හෝ
ගලා හැලෙන රිද්මේ නැහැවී
ඇදි යන්නෙ ඈතින් ඈතට පාවී සුලග සේ

මොහොතින් මොහොතට ගෙවෙනා කාලය
දැනෙනවා කාටත් එක විදියට
ගිනියම් ඉර සඳ සිසිලස
අතරේ හොයනව හොයනවා මේ අපි කවුරුද
ගී ඇති ලොව සිතුවම් කල
අතරේ අහනව බලනවා මේ අපි කවුරුද

ගිනියම් ඉර සඳ සිසිලස
අතරේ හොයනව හොයනවා මේ අපි කවුරුද
ගී ඇති ලොව සිතුවම් කල
අතරේ අහනව බලනවා මේ අපි කවුරුද`,
      romanized: `See see kada wisirunu sithiwili
Diya bubule naliyana pena kaeti waage naethiwae
Hudakalawe thaniwee sitiyama
Sihina aakare kata wetuna waage nimak nae...

Mohothin mohothata gewena kaalaya
Daenenawa kaatath eka widiyata
Giniyam ira sada sisilasa
Athare hoyanawa hoyanawa me api kawruda
Gee aethi lowa sithuwam kala
Athare ahanawa balanawa me api kawruda...

Ira baesa yana gomman yaame
Tharu eka deka dilisena kalu aakaase ho
Galaa haelena ridme naehaewee
Aedi yanne aethin aethata paavee sulaga se...

Mohothin mohothata gewena kaalaya
Daenenawa kaatath eka widiyata
Giniyam ira sada sisilasa
Athare hoyanawa hoyanawa me api kawruda
Gee aethi lowa sithuwam kala
Athare ahanawa balanawa me api kawruda...

Giniyam ira sada sisilasa
Athare hoyanawa hoyanawa me api kawruda
Gee aethi lowa sithuwam kala
Athare ahanawa balanawa me api kawruda...`,
      english: `Scattered thoughts flying in all directions,
Fading away like foam bubbles dancing on the water...
Sitting all alone in solitude,
It feels like falling into an endless mine of dreams...

Time passing second by second,
Felt by everyone in the exact same way,
Between the burning sun and the cool moon,
We keep searching and searching—who are we really?
In a world painted with melodies,
We listen and wonder—who are we really?`,
      meaningSummary: "A deeply philosophical folk-rock anthem contemplating the nature of human existence, transient thoughts, and our eternal quest for self-discovery."
    },
    karaokeLines: [
      { timeMs: 0, textSi: "සී සී කඩ විසිරුණු සිතිවිලි", textEn: "See see kada wisirunu sithiwili", durationMs: 4500 },
      { timeMs: 4600, textSi: "දිය බුබුලේ නලියන පෙණ කැටි වාගේ නැතිවැ", textEn: "Diya bubule naliyana pena kaeti waage naethiwae", durationMs: 5000 },
      { timeMs: 9800, textSi: "හුදකලාවෙ තනිවී සිටියම", textEn: "Hudakalawe thaniwee sitiyama", durationMs: 4400 },
      { timeMs: 14400, textSi: "සිහින ආකරේ කට වැටුනා වගේ නිමක් නෑ", textEn: "Sihina aakare kata wetuna waage nimak nae", durationMs: 5200 },
      { timeMs: 20000, textSi: "මොහොතින් මොහොතට ගෙවෙනා කාලය", textEn: "Mohothin mohothata gewena kaalaya", durationMs: 4200 },
      { timeMs: 24400, textSi: "දැනෙනවා කාටත් එක විදියට", textEn: "Daenenawa kaatath eka widiyata", durationMs: 4300 },
      { timeMs: 28800, textSi: "ගිනියම් ඉර සඳ සිසිලස", textEn: "Giniyam ira sada sisilasa", durationMs: 3900 },
      { timeMs: 32800, textSi: "අතරේ හොයනව හොයනවා මේ අපි කවුරුද", textEn: "Athare hoyanawa hoyanawa me api kawruda", durationMs: 4800 }
    ],
    annotations: [
      {
        id: "ann-api-1",
        lineIndex: 1,
        startChar: 0,
        endChar: 18,
        selectedText: "දිය බුබුලේ නලියන පෙණ කැටි",
        author: "Prof. S. Gunawardena",
        explanation: "Compares fleeting human thoughts to water bubbles that vanish instantaneously, drawing inspiration from Buddhist philosophy on impermanence (Anicca).",
        verified: true,
        upvotes: 215
      }
    ],
    chordPro: `{title: Api Kawruda}
{key: G}
{tempo: 88}

[G]සී සී කඩ විසිරුණු [Em]සිතිවිලි
දිය [C]බුබුලේ නලියන පෙණ [D]කැටි වාගේ නැතිවැ
[G]හුදකලාවෙ තනිවී [Em]සිටියම
සිහින [C]ආකරේ කට වැටුනා [D]වාගේ නිමක් නෑ

[G]මොහොතින් මොහොතට [Em]ගෙවෙනා කාලය
දැ[C]නෙනවා කාටත් [D]එක විදියට
[G]ගිනියම් ඉර සඳ [Em]සිසිලස
අත[C]රේ හොයනව හොයනවා [D]මේ අපි කවුරුද
[G]ගී ඇති ලොව සිතුවම් [Em]කල
අත[C]රේ අහනව බලනවා [D]මේ අපි කවුරුද

[G]ඉර බැස යන ගොම්මන් [Em]යාමේ
තරු [C]එක දෙක දිලිසෙන කළු [D]ආකාසේ හෝ
[G]ගලා හැලෙන රිද්මේ [Em]නැහැවී
ඇදි [C]යන්නෙ ඈතින් ඈතට [D]පාවී සුලග සේ`,
    suggestedCapo: 0
  },
  {
    id: "song-5",
    slug: "manike-mage-hithe",
    titleEn: "Manike Mage Hithe",
    titleSi: "මැණිකේ මගේ හිතේ පෙම් කතාවේ",
    titleTa: "மாணிக்கே 마ණිකේ",
    language: "SINHALA",
    releaseYear: 2020,
    durationSec: 162,
    keySignature: "C#m",
    tempoBpm: 102,
    coverUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80",
    artists: [
      { id: "art-5", nameEn: "Yohani", nameSi: "යොහානි", role: "PRIMARY", avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80", slug: "yohani" },
      { id: "art-satheeshan", nameEn: "Satheeshan", nameSi: "සතීෂන්", role: "FEATURED", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80", slug: "satheeshan" }
    ],
    composers: [
      { id: "art-chamath", nameEn: "Chamath Sangeeth", nameSi: "චමත් සංගීත්", role: "COMPOSER", avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80", slug: "chamath-sangeeth" }
    ],
    lyricists: [
      { id: "art-dulan", nameEn: "Dulan ARX", nameSi: "දුලාන් ARX", role: "LYRICIST", avatarUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80", slug: "dulan-arx" }
    ],
    album: {
      titleEn: "Manike Mage Hithe Global Single",
      titleSi: "මැණිකේ මගේ හිතේ ඒකක ගීතය",
      coverUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"
    },
    genre: "Contemporary Pop",
    moods: ["Joyful", "Catchy", "Romantic", "Upbeat"],
    storyBehind: "Composed by Chamath Sangeeth and originally recorded by Satheeshan, 'Manike Mage Hithe' became an unprecedented global phenomenon when Yohani released her acoustic cover in May 2021. Accumulating over 250M+ views on YouTube, it topped charts across Asia, Europe, and South America.",
    spotifyUrl: "https://open.spotify.com",
    youtubeUrl: "https://youtube.com/watch?v=manike",
    appleMusicUrl: "https://music.apple.com",
    audioUrl: "/audio/manike-mage-hithe.mp3",
    viewsCount: 254000000,
    rating: 4.98,
    lyrics: {
      sinhala: `මැණිකේ මගේ හිතේ
මුදුවේ නුරා හැඟුම් යාවී
අවිලේවි වේදනාවී
මා හැඟුම් නුඹෙ රූපෙ මවාවී...

සිත නුඹෙ ලඟ නතර වෙලා
නුඹෙ කතා හිතේ ඇඳිලා
නෙතු සදහා ඔබෙ රූපෙ පෙනී
මා පෙම් කෙරුවා ඔබ මට හිමිවී...

මැණිකේ මගේ හිතේ
මුදුවේ නුරා හැඟුම් යාවී
අවිලේවි වේදනාවී
මා හැඟුම් නුඹෙ රූපෙ මවාවී...`,
      romanized: `Manike mage hithe
Muduwee nura haengum yaawee
Awileewi wedanaawi
Maa haengum numbe ruupe mawaawee...

Sitha numbe laga nathara welaa
Numbe kathaa hithe aendilaa
Nethu sadahaa obe ruupe penee
Maa pem keruwaa oba mata himiwee...

Manike mage hithe
Muduwee nura haengum yaawee
Awileewi wedanaawi
Maa haengum numbe ruupe mawaawee...`,
      english: `Darling, inside my heart
Gentle romantic feelings intertwine
Softly burning away all painful ache
My inner thoughts paint the picture of your beauty...

My mind has settled near you
Your sweet words drawn across my heart
Before my eyes your form appears
I have loved you, claiming you as mine...`,
      meaningSummary: "An upbeat, poetic declaration of romantic affection celebrating gentle love, beauty, and emotional devotion."
    },
    karaokeLines: [
      { timeMs: 0, textSi: "මැණිකේ මගේ හිතේ", textEn: "Manike mage hithe", durationMs: 4000 },
      { timeMs: 4100, textSi: "මුදුවේ නුරා හැඟුම් යාවී", textEn: "Muduwee nura haengum yaawee", durationMs: 4500 },
      { timeMs: 8700, textSi: "අවිලේවි වේදනාවී", textEn: "Awileewi wedanaawi", durationMs: 4200 },
      { timeMs: 13000, textSi: "මා හැඟුම් නුඹෙ රූපෙ මවාවී...", textEn: "Maa haengum numbe ruupe mawaawee...", durationMs: 4800 },
      { timeMs: 18000, textSi: "සිත නුඹෙ ලඟ නතර වෙලා", textEn: "Sitha numbe laga nathara welaa", durationMs: 4200 },
      { timeMs: 22300, textSi: "නුඹෙ කතා හිතේ ඇඳිලා", textEn: "Numbe kathaa hithe aendilaa", durationMs: 4400 }
    ],
    annotations: [
      {
        id: "ann-manike-1",
        lineIndex: 0,
        startChar: 0,
        endChar: 6,
        selectedText: "මැණිකේ",
        author: "Cultural Editorial Board",
        explanation: "'Manike' is a traditional Sinhala term of endearment literally meaning 'Precious Gem', commonly used in poetic literature to address a beloved woman.",
        verified: true,
        upvotes: 384
      }
    ],
    chordPro: `{title: Manike Mage Hithe}
{key: C#m}
{tempo: 102}

[C#m]මැණිකේ මගේ [A]හිතේ
මුදුවේ නුරා [B]හැඟුම් යාවී
අවිලේවි [G#m]වේදනාවී
මා [C#m]හැඟුම් නුඹෙ [A]රූපෙ මවාවී...

[C#m]සිත නුඹෙ ලඟ [A]නතර වෙලා
[B]නුඹෙ කතා හිතේ [G#m]ඇඳිලා
[C#m]නෙතු සදහා ඔබෙ [A]රූපෙ පෙනී
[B]මා පෙම් කෙරුවා ඔබ [G#m]මට හිමිවී...`,
    suggestedCapo: 4
  }
];

export const MOCK_ARTICLES: EncyclopediaArticle[] = [
  {
    id: "artcl-1",
    slug: "evolution-of-sarala-gee",
    titleEn: "The Evolution of Sarala Gee: Sri Lanka's Light Classical Renaissance",
    titleSi: "සරල ගී සම්ප්‍රදායේ විකාශනය සහ ස්වර්ණමය යුගය",
    category: "Genre",
    excerpt: "Discover how pioneers like W. D. Amaradeva, Sunil Santha, and C. de S. Kulatillake forged a distinct Sri Lankan musical identity by blending Hindustani Raags with native Sinhala folk melodies.",
    content: `Sarala Gee (literally 'Light Songs') represents the golden era of Sri Lankan vocal and orchestral music. Originating in Radio Ceylon studios during the mid-20th century, Sarala Gee moved away from copying Hindi film tunes and established a rich, literate, and uniquely Sinhala musical idiom.

### Key Milestones:
1. **The Radio Ceylon Auditions**: Sunil Santha's early compositions ('Olu Pipila', 'Handapane') broke away from North Indian classical dominance.
2. **Professor Ratanjankar's Visit (1952)**: Graded Sri Lankan artistes, placing W.D. Amaradeva and Nanda Malini at the highest caliber.
3. **The Sekara-Amaradeva Collaboration**: Mahagama Sekara's poetic genius combined with Amaradeva's Hindustani base created timeless masterpieces.`,
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1000&auto=format&fit=crop&q=80",
    readTimeMinutes: 6,
    author: "Senior Musicologist Editorial Team",
    publishedDate: "2026-05-15",
    keyTakeaways: [
      "Sarala Gee transformed Sri Lanka's broadcasting landscape in the 1950s.",
      "Blended Raag Yaman and Bhairavi with Geta Beraya and Jana Gee rhythms.",
      "Established Sinhala poetry as central to song composition."
    ]
  },
  {
    id: "artcl-2",
    slug: "traditional-instruments-ravanahatha-and-beraya",
    titleEn: "Sacred Timbres: The Ravanahatha, Geta Beraya, and Yak Beraya",
    titleSi: "හෙළයේ දේශීය වාද්‍ය භාණ්ඩ සහ රාවණාහස්තයේ අභිරහස",
    category: "Instrument",
    excerpt: "An exploration of ancient Sri Lankan acoustic engineering, from the bowed string Ravanahatha to the resonant drums used in Kandyan and Low-country ritual performances.",
    content: `Sri Lanka possesses one of the world's most sophisticated drum acoustic heritage traditions.

### The Geta Beraya (Kandyan Drum)
Tapered at both ends and carved from Kohomba (Neem) or Ehala wood, the Geta Beraya features goat-skin on one side and monkey-skin on the other, producing distinct high and low frequencies essential for Shanthikarma rituals.`,
    imageUrl: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1000&auto=format&fit=crop&q=80",
    readTimeMinutes: 5,
    author: "Cultural Heritage Research Group",
    publishedDate: "2026-06-20",
    keyTakeaways: [
      "Ravanahatha is believed to be the earliest precursor to the modern violin.",
      "Geta Beraya uses dual-skin membrane tuning for rich harmonic overtones."
    ]
  }
];
