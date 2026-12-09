const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_MAP: Record<string, string> = {
  'Db': 'C#', 'Eb': 'D#', 'Fb': 'E', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#', 'Cb': 'B'
};

export function transposeNote(note: string, semitones: number): string {
  if (!note) return '';
  
  // Separate root note from chord quality (e.g. "Am7" -> root "A", quality "m7")
  const match = note.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return note;

  let root = match[1];
  const quality = match[2] || '';

  if (FLAT_MAP[root]) {
    root = FLAT_MAP[root];
  }

  const index = NOTES.indexOf(root);
  if (index === -1) return note;

  let newIndex = (index + semitones) % 12;
  if (newIndex < 0) newIndex += 12;

  return NOTES[newIndex] + quality;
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
