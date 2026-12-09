import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sinhalaToSinglish } from './transliterate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

export function getMandarameSong() {
  const songFilePath = path.join(ROOT_DIR, 'Songs', 'Songs.md.txt');
  let rawContent = '';
  try {
    rawContent = fs.readFileSync(songFilePath, 'utf-8');
  } catch (err) {
    console.warn('Could not read Songs/Songs.md.txt, using bundled data.', err);
  }

  const sinhalaLyrics = [
    'පාළු අහසක රෑක',
    'තනියම මං නුඹව සෙව්වා',
    '',
    'අමාවකට සද නැතත්',
    'ඹබව මැව්නා',
    '',
    'මතකසැමරැම් අතරමග',
    'හිත නිතර සැරිසැරුවා',
    '',
    'මංමුළා වූ',
    'හීනයක ගිලුනා',
    '',
    'මන්දාරමේ හීන බැදි පාලු',
    'මන්තීරුවේ ආදරේ කුරුටු ගී',
    '',
    'මේ හිතින් මැකී නොයෙනා',
    'ගිම්හානයේ සුවද දුන් dhalia මල්',
    '',
    'අගින් හීනයක පාර අද',
    'මීදුමෙන් ගිලී පෙනෙනා',
    '',
    'සුසුමන් සිරවූ බොල් හදවත කොනේ',
    'ඔබගේ කැළුමන් තවමත් සුවඳ දේ',
    '',
    'සිතු දැහැන් බිද දමා මතකයන් පාරවා',
    'ඈ සිතිජ මානේ බලා නොපෙනී ගියා',
    '',
    'මා අද පාළු හදවත',
    'ඉමේ ඔබෙ රුව මැව්වා',
    '',
    'මතකෙන් සමුදී මේ අවසන් පැයේ',
    'නොකියූ හැගුමන් තවමත් පන ගැහේ',
    '',
    'ජීවිතේ වේදනා සුළගකට මුසුකරන්',
    'පාළු අහසක් පුරා ඔබෙ රුව මැව්වා',
    '',
    'ආ දුර මොහොතකින්',
    'බොදවුවත් සිත ඔබ පැතුවා'
  ].join('\n');

  const romanizedLyrics = sinhalaLyrics
    .split('\n')
    .map(line => line.trim() ? sinhalaToSinglish(line) : '')
    .join('\n');

  const englishTranslation = [
    'In the dark lonely night sky,',
    'I searched for you all alone,',
    '',
    'Even though the new moon brought no light,',
    'Your vision appeared before me,',
    '',
    'Amidst fleeting souvenirs of memories,',
    'My heart wandered restlessly,',
    '',
    'Lost in delusion,',
    'Submerged in an unattainable dream.',
    '',
    'In the overcast rain where dreams were spun,',
    'On lonely pathways etched with tender graffiti of our love,',
    '',
    'Never fading from this aching soul,',
    'Like the dahlia blossoms that gifted fragrant summer,',
    '',
    'At the edge of dreams, the path today,',
    'Is gently veiled within the falling mist.',
    '',
    'Trapped in the corner of a hollow heart,',
    'The fragrance of your radiance still lingers.',
    '',
    'Breaking deep contemplations, stirring old memories,',
    'She gazed at the horizon line and gently disappeared.',
    '',
    'Today, in the vast borders of my desolate heart,',
    'I envisioned your gentle face once more.',
    '',
    'Parting from memories in this lingering hour,',
    'Unspoken feelings still beat with living warmth.',
    '',
    'Dissolving life’s deep sorrow into the whispers of wind,',
    'Across a lonely sky, I painted your memory.',
    '',
    'Even if our long journey faded in a single heartbeat,',
    'My heart continued to long for you.'
  ].join('\n');

  const chordPro = `[Chorus]
[Am]පාළු අහසක [G]රෑක
[F]තනියම මං [Em]නුඹව [Am]සෙව්වා
[Am]අමාවකට සද [G]නැතත්
[F]ඔබව [G]මැව්[Am]නා

[Verse 1]
[Am]මතකසැමරැම් [Em]අතරමග
[F]හිත නිතර [G]සැරිසැ[Am]රුවා
[Dm]මංමුළා [G]වූ
[F]හීනයක [G]ගිලු[Am]නා

[Chorus 2]
[Am]මන්දාරමේ හීන [G]බැදි පාලු
[F]මන්තීරුවේ [G]ආදරේ කුරුටු [Am]ගී
[Am]මේ හිතින් මැකී [G]නොයෙනා
[F]ගිම්හානයේ සුවද [G]දුන් dhalia [Am]මල්

[Verse 2]
[Am]සුසුමන් සිරවූ [Em]බොල් හදවත කොනේ
[F]ඔබගේ කැළුමන් [G]තවමත් සුවඳ [Am]දේ
[Dm]සිතු දැහැන් බිද [G]දමා මතකයන් පාරවා
[F]ඈ සිතිජ මානේ බලා [G]නොපෙනී [Am]ගියා`;

  // Synchronized Karaoke Lines for audio playback
  const rawLines = sinhalaLyrics.split('\n').filter(l => l.trim().length > 0);
  let currentTime = 4000; // 4s intro
  const karaokeLines = rawLines.map((si, idx) => {
    const duration = 3600;
    const item = {
      timeMs: currentTime,
      textSi: si,
      textEn: sinhalaToSinglish(si),
      durationMs: duration,
    };
    currentTime += duration + 600;
    return item;
  });

  return {
    id: 'song-mandarame-2026',
    slug: 'mandarame',
    titleEn: 'Mandarame',
    titleSi: 'මන්දාරමේ',
    language: 'SINHALA',
    releaseYear: 2026,
    durationSec: 256,
    keySignature: 'A minor (Am)',
    tempoBpm: 78,
    coverUrl: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&auto=format&fit=crop&q=80',
    artists: [
      {
        id: 'artist-sesandu-dineth',
        nameEn: 'Sesandu Dineth',
        nameSi: 'සෙසදු දිනෙත්',
        role: 'PRIMARY',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        slug: 'sesandu-dineth'
      }
    ],
    composers: [
      {
        id: 'artist-sesandu-dineth',
        nameEn: 'Sesandu Dineth',
        nameSi: 'සෙසදු දිනෙත්',
        role: 'COMPOSER',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        slug: 'sesandu-dineth'
      }
    ],
    lyricists: [
      {
        id: 'artist-sesandu-dineth',
        nameEn: 'Sesandu Dineth',
        nameSi: 'සෙසදු දිනෙත්',
        role: 'LYRICIST',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        slug: 'sesandu-dineth'
      }
    ],
    album: {
      titleEn: 'Mandarame Singles 2026',
      titleSi: 'මන්දාරමේ සිංගල්ස්',
      coverUrl: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&auto=format&fit=crop&q=80'
    },
    genre: 'Melancholic Ballad / Indie Pop',
    moods: ['Melancholic', 'Nostalgic', 'Romantic', 'Solitude', 'Atmospheric'],
    storyBehind: 'Released in 2026 by Sesandu Dineth, Mandarame is a haunting and deeply emotive ballad reflecting on unfulfilled longing, distant horizons, and love that remains preserved like dahlia flowers in mist.',
    spotifyUrl: 'https://open.spotify.com',
    youtubeUrl: 'https://youtube.com',
    appleMusicUrl: 'https://music.apple.com',
    viewsCount: 48920,
    rating: 4.95,
    lyrics: {
      sinhala: sinhalaLyrics,
      romanized: romanizedLyrics,
      english: englishTranslation,
      meaningSummary: 'A poetic meditation on wandering through memory-soaked landscapes while looking at a moonless sky, cherishing an unforgettable love that still gently blooms despite physical separation.'
    },
    karaokeLines,
    annotations: [
      {
        id: 'ann-manda-1',
        lineIndex: 12,
        startChar: 0,
        endChar: 24,
        selectedText: 'මන්දාරමේ හීන බැදි පාලු',
        author: 'CeyLyrics Cultural Board',
        explanation: 'The term "Mandarama" in Sinhala literature evokes the heavy, darkened, overcast rain clouds before a monsoon downpour, symbolizing emotional weight and melancholy.',
        verified: true,
        upvotes: 42
      },
      {
        id: 'ann-manda-2',
        lineIndex: 16,
        startChar: 0,
        endChar: 33,
        selectedText: 'ගිම්හානයේ සුවද දුන් dhalia මල්',
        author: 'Sesandu Dineth Official Note',
        explanation: 'Dahlias bloom vibrantly during warm seasons but wither swiftly, serving as a metaphor for fleeting summer romances that leave timeless fragrances in the mind.',
        verified: true,
        upvotes: 68
      }
    ],
    chordPro,
    suggestedCapo: 0,
    audioUrl: '/audio/mandarame.mp3'
  };
}
