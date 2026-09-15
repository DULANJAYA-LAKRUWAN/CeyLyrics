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
    const nextChar = i + 1 < len ? text[i + 1] : null;

    if (VOWEL_MAP[char]) {
      result += VOWEL_MAP[char];
      i++;
    } else if (CONSONANT_MAP[char]) {
      const base = CONSONANT_MAP[char];
      if (nextChar && DIACRITIC_MAP[nextChar] !== undefined) {
        result += base + DIACRITIC_MAP[nextChar];
        i += 2;
      } else if (nextChar === '්') {
        result += base;
        i += 2;
      } else {
        result += base + 'a';
        i++;
      }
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

export function matchesPhonetically(targetText: string, searchQuery: string): boolean {
  if (!targetText || !searchQuery) return false;
  const qNorm = normalizePhoneticText(searchQuery);
  if (!qNorm) return false;

  const targetNorm = normalizePhoneticText(targetText);
  if (targetNorm.includes(qNorm)) return true;

  // Check romanized / Singlish
  const targetSinglish = sinhalaToSinglish(targetText).toLowerCase();
  if (targetSinglish.includes(qNorm)) return true;

  // Normalize consecutive double vowels like "aa" <-> "a", "ee" <-> "e"
  const relaxedQ = qNorm.replace(/(.)\1+/g, '$1');
  const relaxedTarget = targetSinglish.replace(/(.)\1+/g, '$1');
  if (relaxedTarget.includes(relaxedQ)) return true;

  return false;
}
