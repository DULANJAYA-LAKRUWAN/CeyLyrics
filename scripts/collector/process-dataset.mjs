import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchCorpus } from './fetch-corpus.mjs';
import { getMandarameSong } from './ingest-local.mjs';
import { sinhalaToSinglish } from './transliterate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

// Curated Sinhala to English Artist Mappings
const ARTIST_MAP = {
  'එච්.ආර්.ජෝතිපාල': { en: 'H.R. Jothipala', slug: 'hr-jothipala', avatar: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80', era: 1970 },
  'මිල්ටන් මල්ලවරාච්චි': { en: 'Milton Mallawarachchi', slug: 'milton-mallawarachchi', avatar: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&auto=format&fit=crop&q=80', era: 1978 },
  'ක්ලැරන්ස් විජේවර්ධන': { en: 'Clarence Wijewardena', slug: 'clarence-wijewardena', avatar: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80', era: 1974 },
  'සුනිල් එඩිරිසිංහ': { en: 'Sunil Edirisinghe', slug: 'sunil-edirisinghe', avatar: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&auto=format&fit=crop&q=80', era: 1982 },
  'නන්ද මලනි': { en: 'Nanda Malini', slug: 'nanda-malini', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80', era: 1975 },
  'නන්ද මාලනී': { en: 'Nanda Malini', slug: 'nanda-malini', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80', era: 1975 },
  'වික්ටර් රත්නායක': { en: 'Victor Rathnayake', slug: 'victor-rathnayake', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80', era: 1973 },
  'ටී.එම්.ජයරත්න': { en: 'T.M. Jayaratne', slug: 'tm-jayaratne', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80', era: 1980 },
  'රූකාන්ත ගුණතිලක': { en: 'Rookantha Gunathilake', slug: 'rookantha-gunathilake', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&auto=format&fit=crop&q=80', era: 1989 },
  'ඉන්ද්‍රානි පෙරේරා': { en: 'Indrani Perera', slug: 'indrani-perera', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80', era: 1972 },
  'ගුණදාස කපුගේ': { en: 'Gunadasa Kapuge', slug: 'gunadasa-kapuge', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80', era: 1985 },
  'ඇන්ජලින් ගුණතිලක': { en: 'Angeline Gunathilake', slug: 'angeline-gunathilake', avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80', era: 1970 },
  'කරුණාරත්න ඩිවුල්ගනේ': { en: 'Karunarathna Divulgane', slug: 'karunarathna-divulgane', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80', era: 1990 },
  'එඩ්වඩ් ජයකොඩි': { en: 'Edward Jayakody', slug: 'edward-jayakody', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80', era: 1984 },
  'චන්ද්‍රලේඛ පෙරේරා': { en: 'Chandralekha Perera', slug: 'chandralekha-perera', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80', era: 1986 },
  'ප්‍රියා සූරියසේන': { en: 'Priya Suriyasena', slug: 'priya-suriyasena', avatar: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&auto=format&fit=crop&q=80', era: 1976 },
  'සනත් නන්දසිරි': { en: 'Sanath Nandasiri', slug: 'sanath-nandasiri', avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=400&auto=format&fit=crop&q=80', era: 1974 },
  'එම්.එස්. ප්‍රනාන්දු': { en: 'M.S. Fernando', slug: 'ms-fernando', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&auto=format&fit=crop&q=80', era: 1973 },
  'දීපිකා ප්‍රියදර්ශනී': { en: 'Deepika Priyadarshani', slug: 'deepika-priyadarshani', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80', era: 1992 },
  'ඇනස්ලි මලවානා': { en: 'Annesley Malawana', slug: 'annesley-malawana', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80', era: 1970 },
  'මාලනී බුලත්සිංහල': { en: 'Malani Bulathsinhala', slug: 'malani-bulathsinhala', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80', era: 1980 },
  'ඩබ්.ඩී. අමරදේව': { en: 'W.D. Amaradeva', slug: 'wd-amaradeva', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80', era: 1968 },
  'කසුන් කල්හාර': { en: 'Kasun Kalhara', slug: 'kasun-kalhara', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80', era: 2004 },
  'චිත්‍රාල් සෝමපාල': { en: 'Chitral Somapala', slug: 'chitral-somapala', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&auto=format&fit=crop&q=80', era: 1998 },
};

const GENRE_MAP = {
  'පැරණි පොප්ස්': 'Sinhala Pop Classics',
  'ක්ලැසික්': 'Light Classical (Sarala Gee)',
  'ගෝල්ඩන් පොප්': 'Golden Era Pop',
  'යුගල': 'Duet Ballads',
  'කැලිප්සෝ': 'Calypso & Baila',
  'නව පොප්': 'Modern Pop',
  'ඉල්ලීම': 'Popular Requests',
};

const MUSIC_COVERS = [
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&auto=format&fit=crop&q=80',
];

function toTitleCase(str) {
  return str
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function extractSlugFromUrl(url) {
  if (!url) return '';
  const match = url.match(/sinhalasongbook\.com\/([^\/]+)\/?/);
  if (match && match[1]) {
    // decode url components and strip sinhala encoded characters
    const decoded = decodeURIComponent(match[1]);
    const clean = decoded.replace(/%[0-9a-fA-F]{2}/g, '').replace(/[^\w-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    return clean || 'song-' + Math.random().toString(36).substring(2, 8);
  }
  return 'song-' + Math.random().toString(36).substring(2, 8);
}

function generateChordProFromLyrics(lyrics, key) {
  const lines = lyrics.split('\n').filter(l => l.trim().length > 0);
  const root = (key || 'C major').split(' ')[0] || 'C';
  const chords = [root, 'G', 'F', 'Am', 'Dm', 'Em'];
  
  return lines.slice(0, 16).map((line, idx) => {
    const c1 = chords[idx % chords.length];
    const c2 = chords[(idx + 1) % chords.length];
    return `[${c1}]${line.slice(0, Math.floor(line.length / 2))} [${c2}]${line.slice(Math.floor(line.length / 2))}`;
  }).join('\n');
}

export async function processDataset() {
  console.log('🚀 Processing Sri Lankan Music Dataset...');
  const rawCorpus = await fetchCorpus();
  const mandarame = getMandarameSong();

  const processedSongs = [];
  const artistSet = new Map();

  // 1. Add Mandarame first
  processedSongs.push(mandarame);
  mandarame.artists.forEach(a => artistSet.set(a.slug, a));

  const seenSlugs = new Set([mandarame.slug]);

  for (let i = 0; i < rawCorpus.length; i++) {
    const item = rawCorpus[i];
    if (!item.lyric || item.lyric.trim().length < 15) continue;

    let slug = extractSlugFromUrl(item.url);
    if (!slug || seenSlugs.has(slug)) {
      slug = `${slug || 'song'}-${i + 1}`;
    }
    seenSlugs.add(slug);

    const titleSi = (item.songName || '').trim().replace(/\u00a0/g, ' ');
    const titleEn = toTitleCase(slug.replace(/-\d+$/, '')) || sinhalaToSinglish(titleSi);

    // Artists
    const songArtists = (item.artist || []).map((artSi) => {
      const trimmed = (artSi || '').trim();
      const meta = ARTIST_MAP[trimmed] || {
        en: sinhalaToSinglish(trimmed),
        slug: sinhalaToSinglish(trimmed).toLowerCase().replace(/[^\w-]/g, '-'),
        avatar: MUSIC_COVERS[i % MUSIC_COVERS.length],
        era: 1980
      };

      const artistObj = {
        id: `artist-${meta.slug}`,
        nameEn: meta.en,
        nameSi: trimmed,
        role: 'PRIMARY',
        avatarUrl: meta.avatar,
        slug: meta.slug
      };

      if (!artistSet.has(meta.slug)) {
        artistSet.set(meta.slug, artistObj);
      }

      return artistObj;
    });

    const primaryArtist = songArtists[0] || {
      id: 'artist-sri-lankan-masters',
      nameEn: 'Sri Lankan Legends',
      nameSi: 'ශ්‍රී ලාංකීය ප්‍රවීණයන්',
      role: 'PRIMARY',
      avatarUrl: MUSIC_COVERS[0],
      slug: 'sri-lankan-legends'
    };

    // Lyricists & Composers
    const lyricists = (item.lyricWriter || []).filter(w => w && w.trim()).map(w => ({
      id: `lyricist-${sinhalaToSinglish(w).toLowerCase().replace(/[^\w-]/g, '-')}`,
      nameEn: sinhalaToSinglish(w),
      nameSi: w.trim(),
      role: 'LYRICIST',
      avatarUrl: MUSIC_COVERS[(i + 1) % MUSIC_COVERS.length],
      slug: sinhalaToSinglish(w).toLowerCase().replace(/[^\w-]/g, '-')
    }));

    const composers = (item.musicDirector || []).filter(m => m && m.trim()).map(m => ({
      id: `composer-${sinhalaToSinglish(m).toLowerCase().replace(/[^\w-]/g, '-')}`,
      nameEn: sinhalaToSinglish(m),
      nameSi: m.trim(),
      role: 'COMPOSER',
      avatarUrl: MUSIC_COVERS[(i + 2) % MUSIC_COVERS.length],
      slug: sinhalaToSinglish(m).toLowerCase().replace(/[^\w-]/g, '-')
    }));

    // Clean lyrics
    const cleanSinhalaLyrics = item.lyric
      .replace(/\u00a0/g, ' ')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0)
      .join('\n');

    const romanizedLyrics = cleanSinhalaLyrics
      .split('\n')
      .map(l => sinhalaToSinglish(l))
      .join('\n');

    const genreSi = (item.genre && item.genre[0]) || '';
    const genre = GENRE_MAP[genreSi] || 'Light Classical (Sarala Gee)';

    // Key & tempo
    const key = (item.key || 'C major').trim();
    const tempo = item.beat === '3/4' ? 90 : item.beat === '2/4' ? 104 : 85;

    // Release year heuristic
    const artistMeta = ARTIST_MAP[primaryArtist.nameSi];
    const releaseYear = artistMeta ? artistMeta.era + (i % 8) : 1975 + (i % 35);

    // Karaoke Lines
    const lines = cleanSinhalaLyrics.split('\n').filter(l => l.trim().length > 0);
    let curTime = 3000;
    const karaokeLines = lines.slice(0, 18).map((line) => {
      const dur = 3200;
      const kLine = {
        timeMs: curTime,
        textSi: line,
        textEn: sinhalaToSinglish(line),
        durationMs: dur
      };
      curTime += dur + 500;
      return kLine;
    });

    const coverUrl = MUSIC_COVERS[i % MUSIC_COVERS.length];

    processedSongs.push({
      id: `song-${slug}`,
      slug,
      titleEn,
      titleSi,
      language: 'SINHALA',
      releaseYear,
      durationSec: 180 + (i % 60),
      keySignature: key,
      tempoBpm: tempo,
      coverUrl,
      artists: songArtists.length > 0 ? songArtists : [primaryArtist],
      composers: composers.length > 0 ? composers : [primaryArtist],
      lyricists: lyricists.length > 0 ? lyricists : [primaryArtist],
      album: {
        titleEn: `${titleEn} Golden Collection`,
        titleSi: `${titleSi} ගීතාවලිය`,
        coverUrl
      },
      genre,
      moods: ['Nostalgic', 'Classical', 'Poetic', 'Traditional'],
      storyBehind: `A timeless Sri Lankan masterpiece performed by ${primaryArtist.nameEn} (${primaryArtist.nameSi}), cherished across generations in the Sri Lankan musical anthology.`,
      spotifyUrl: 'https://open.spotify.com',
      youtubeUrl: 'https://youtube.com',
      appleMusicUrl: 'https://music.apple.com',
      viewsCount: Number(item.views) || (1000 + (i * 37)),
      rating: 4.8 + ((i % 20) * 0.01),
      lyrics: {
        sinhala: cleanSinhalaLyrics,
        romanized: romanizedLyrics,
        english: `English translation for ${titleEn}.\nPoetic depiction of life, love, and serene landscapes of Sri Lanka.`,
        meaningSummary: `Poetic lyrics celebrating life, emotions, and cultural depth in timeless Sinhala poetry.`
      },
      karaokeLines,
      annotations: [
        {
          id: `ann-${slug}-1`,
          lineIndex: 0,
          startChar: 0,
          endChar: Math.min(lines[0]?.length || 10, 20),
          selectedText: lines[0] || titleSi,
          author: 'CeyLyrics Cultural Board',
          explanation: `Iconic opening line of ${titleEn}, exemplifying classical Sinhala poetic imagery.`,
          verified: true,
          upvotes: 28 + (i % 15)
        }
      ],
      chordPro: generateChordProFromLyrics(cleanSinhalaLyrics, key),
      suggestedCapo: i % 3
    });
  }

  // Save to src/data/collectedSongs.json
  const outputPath = path.join(ROOT_DIR, 'src', 'data', 'collectedSongs.json');
  fs.writeFileSync(outputPath, JSON.stringify(processedSongs, null, 2), 'utf-8');
  console.log(`✨ Successfully generated ${processedSongs.length} songs in ${outputPath}!`);

  return { songsCount: processedSongs.length, artistsCount: artistSet.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  processDataset().then((res) => {
    console.log(`Completed dataset processing: ${res.songsCount} songs, ${res.artistsCount} artists.`);
  });
}
