const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_MAP: Record<string, string> = {
  'Db': 'C#', 'Eb': 'D#', 'Fb': 'E', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#', 'Cb': 'B'
};

function transposeSinglePitch(pitch: string, semitones: number): string {
  const normalized = FLAT_MAP[pitch] ?? pitch;
  const index = NOTES.indexOf(normalized);
  if (index === -1) return pitch;

  let newIndex = (index + semitones) % 12;
  if (newIndex < 0) newIndex += 12;
  return NOTES[newIndex];
}

export function transposeNote(note: string, semitones: number): string {
  if (!note) return '';

  // Support slash chords (e.g. "G/B" -> transpose both "G" and bass note "B")
  const slashParts = note.split('/');
  if (slashParts.length === 2) {
    const [mainChord, bassNote] = slashParts;
    const transposedMain = transposeNote(mainChord, semitones);
    const bassMatch = bassNote.match(/^([A-G][#b]?)(.*)$/);
    if (bassMatch) {
      return `${transposedMain}/${transposeSinglePitch(bassMatch[1], semitones)}${bassMatch[2] || ''}`;
    }
    return `${transposedMain}/${bassNote}`;
  }

  // Separate root note from chord quality (e.g. "Am7" -> root "A", quality "m7")
  const match = note.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return note;

  const root = match[1];
  const quality = match[2] || '';
  return transposeSinglePitch(root, semitones) + quality;
}

export interface ParsedChordLine {
  isChordLine: boolean;
  tokens: { chord?: string; text: string }[];
}

export function parseChordPro(content: string, semitones: number = 0): ParsedChordLine[] {
  const lines = content.split('\n');
  const result: ParsedChordLine[] = [];

  for (const line of lines) {
    // Skip directive tags like {title: ...} or {key: ...}
    if (line.trim().startsWith('{') && line.trim().endsWith('}')) {
      continue;
    }

    if (!line.includes('[')) {
      result.push({
        isChordLine: false,
        tokens: [{ text: line }]
      });
      continue;
    }

    const tokens: { chord?: string; text: string }[] = [];
    const regex = /\[(.*?)\]([^\[]*)/g;
    let match;
    let lastIndex = 0;

    while ((match = regex.exec(line)) !== null) {
      // Preserve any lyric text appearing before the first [Chord]
      if (match.index > lastIndex) {
        const leadingText = line.slice(lastIndex, match.index);
        if (leadingText) {
          tokens.push({ text: leadingText });
        }
      }

      const rawChord = match[1];
      const text = match[2];
      const transposedChord = semitones !== 0 ? transposeNote(rawChord, semitones) : rawChord;

      tokens.push({
        chord: transposedChord,
        text: text
      });
      lastIndex = regex.lastIndex;
    }

    if (tokens.length > 0) {
      result.push({
        isChordLine: true,
        tokens
      });
    } else {
      result.push({
        isChordLine: false,
        tokens: [{ text: line }]
      });
    }
  }

  return result;
}
