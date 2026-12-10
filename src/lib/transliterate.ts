// Sinhala to Singlish & Singlish to Sinhala Phonetic Romanizer for Search

const VOWEL_MAP: Record<string, string> = {
  'අ': 'a', 'ආ': 'aa', 'ඇ': 'ae', 'ඈ': 'aae', 'ඉ': 'i', 'ඊ': 'ee', 'උ': 'u', 'ඌ': 'oo',
  'ඍ': 'ru', 'ඎ': 'ruu', 'එ': 'e', 'ඒ': 'ee', 'ඓ': 'ai', 'ඔ': 'o', 'ඕ': 'oo', 'ඖ': 'au',
};

const CONSONANT_MAP: Record<string, string> = {
  'ක': 'k', 'ඛ': 'kh', 'ග': 'g', 'ඝ': 'gh', 'ඞ': 'ng', 'ඟ': 'ng',
  'ච': 'ch', 'ඡ': 'chh', 'ජ': 'j', 'ඣ': 'jh', 'ඤ': 'gn', 'ඥ': 'gn', 'ඦ': 'nj',
  'ට': 't', 'ඨ': 'th', 'ඩ': 'd', 'ඪ': 'dh', 'ණ': 'n', 'ඬ': 'nd',
  'ත': 'th', 'ථ': 'th', 'ද': 'd', 'ධ': 'dh', 'න': 'n', 'ඳ': 'nd',
  'ප': 'p', 'ඵ': 'ph', 'බ': 'b', 'භ': 'bh', 'ම': 'm', 'ඹ': 'mb',
  'ය': 'y', 'ර': 'r', 'ල': 'l', 'ව': 'w', 'ශ': 'sh', 'ෂ': 'sh', 'ස': 's', 'හ': 'h', 'ළ': 'l', 'ෆ': 'f',
};

const DIACRITIC_MAP: Record<string, string> = {
  '්': '', // hal
  'ා': 'aa',
  'ැ': 'ae',
  'ෑ': 'aae',
  'ි': 'i',
  'ී': 'ee',
  'ු': 'u',
  'ූ': 'oo',
  'ෘ': 'ru',
  'ෲ': 'ruu',
  'ෙ': 'e',
  'ේ': 'ee',
  'ෛ': 'ai',
  'ො': 'o',
  'ෝ': 'oo',
  'ෞ': 'au',
};

const POST_MODIFIER_MAP: Record<string, string> = {
  'ං': 'ng',
  'ඃ': 'h',
};

export function sinhalaToSinglish(text: string): string {
  if (!text) return '';
  let result = '';
  const len = text.length;
  let i = 0;

  while (i < len) {
    const char = text[i];

    if (VOWEL_MAP[char]) {
      result += VOWEL_MAP[char];
      i++;
      if (i < len && POST_MODIFIER_MAP[text[i]]) {
        result += POST_MODIFIER_MAP[text[i]];
        i++;
      }
    } else if (CONSONANT_MAP[char]) {
      let base = CONSONANT_MAP[char];
      i++;

      // Handle Sinhala Rakaransaya (් + ZWJ + ර) and Yansaya (් + ZWJ + ය)
      if (
        i + 2 < len &&
        text[i] === '්' &&
        text[i + 1] === '\u200D' &&
        (text[i + 2] === 'ර' || text[i + 2] === 'ය')
      ) {
        base += text[i + 2] === 'ර' ? 'r' : 'y';
        i += 3;
      }

      if (i < len && DIACRITIC_MAP[text[i]] !== undefined) {
        result += base + DIACRITIC_MAP[text[i]];
        i++;
      } else {
        result += base + 'a';
      }

      if (i < len && POST_MODIFIER_MAP[text[i]]) {
        result += POST_MODIFIER_MAP[text[i]];
        i++;
      }
    } else if (POST_MODIFIER_MAP[char]) {
      result += POST_MODIFIER_MAP[char];
      i++;
    } else if (char === '\u200D' || char === '\u200C') {
      i++;
    } else {
      result += char;
      i++;
    }
  }

  return result;
}

export function normalizePhoneticText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^\w\s\u0D80-\u0DFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSinglishPhonetics(text: string): string {
  return text
    .toLowerCase()
    .replace(/aa/g, 'a')
    .replace(/ee|ii/g, 'i')
    .replace(/oo|uu/g, 'u')
    .replace(/ae/g, 'a')
    .replace(/th/g, 't')
    .replace(/dh/g, 'd')
    .replace(/ph/g, 'p')
    .replace(/bh/g, 'b')
    .replace(/sh/g, 's')
    .replace(/ch/g, 'c')
    .replace(/(.)\1+/g, '$1');
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr.push(Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost));
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

export function matchesPhonetically(targetText: string, searchQuery: string): boolean {
  if (!targetText || !searchQuery) return false;
  const qNorm = normalizePhoneticText(searchQuery);
  if (!qNorm) return false;

  const targetNorm = normalizePhoneticText(targetText);
  if (targetNorm.includes(qNorm)) return true;

  // Check romanized / Singlish
  const targetSinglish = sinhalaToSinglish(targetText).toLowerCase();
  if (targetSinglish.includes(qNorm)) return true;

  // Normalize Singlish digraphs & double vowels ("mandharame" <-> "mandarame")
  const phoneticQ = normalizeSinglishPhonetics(qNorm);
  const phoneticTarget = normalizeSinglishPhonetics(targetSinglish);
  if (phoneticTarget.includes(phoneticQ)) return true;

  // Fuzzy word-level edit-distance matching for typos (length >= 4)
  if (phoneticQ.length >= 4 && !phoneticQ.includes(' ')) {
    const words = phoneticTarget.split(/\s+/);
    const maxDist = phoneticQ.length >= 7 ? 2 : 1;
    if (words.some((w) => w.length >= 3 && Math.abs(w.length - phoneticQ.length) <= maxDist && levenshteinDistance(w, phoneticQ) <= maxDist)) {
      return true;
    }
  }

  return false;
}
