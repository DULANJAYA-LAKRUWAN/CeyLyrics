import fs from 'fs';
import path from 'path';

export interface ModerationItem {
  id: string;
  title: string;
  titleSi?: string;
  artist: string;
  genre?: string;
  keySignature?: string;
  sinhalaLyrics?: string;
  romanizedLyrics?: string;
  chordPro?: string;
  submittedBy: string;
  type: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  createdAt: string;
}

const DEFAULT_SEED: ModerationItem[] = [
  {
    id: 'item-1',
    title: 'Aadara Hasakemi',
    artist: 'H. R. Jothipala',
    submittedBy: 'kamal_perera',
    type: 'Chords Submission',
    status: 'PENDING',
    createdAt: '2026-12-09T10:00:00Z',
  },
  {
    id: 'item-2',
    title: 'Sanda Mithuri',
    artist: 'Sunil Santha',
    submittedBy: 'nuwan_d',
    type: 'Tamil Translation',
    status: 'PENDING',
    createdAt: '2026-12-09T11:30:00Z',
  },
  {
    id: 'item-3',
    title: 'Ran Kenden',
    artist: 'Nanda Malini',
    submittedBy: 'sunil_lk',
    type: 'Metadata Edit',
    status: 'PENDING',
    createdAt: '2026-12-09T12:15:00Z',
  },
];

const STORE_FILE = path.join(process.cwd(), 'src', 'data', 'moderationQueue.json');
let memoryStore: ModerationItem[] | null = null;

function readStore(): ModerationItem[] {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'));
      if (Array.isArray(parsed)) {
        memoryStore = parsed as ModerationItem[];
        return memoryStore;
      }
    }
  } catch {
    // fallback to seed
  }
  memoryStore = [...DEFAULT_SEED];
  return memoryStore;
}

function writeStore(items: ModerationItem[]) {
  memoryStore = items;
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(items, null, 2), 'utf-8');
  } catch {
    // ignore read-only fs
  }
}

export function getPendingModerationItems(): ModerationItem[] {
  return readStore().filter((i) => i.status === 'PENDING');
}

export function getModerationHistoryCount(): number {
  return readStore().filter((i) => i.status !== 'PENDING').length;
}

export function addModerationSubmission(
  input: Omit<ModerationItem, 'id' | 'status' | 'createdAt'>
): ModerationItem {
  const store = readStore();
  const item: ModerationItem = {
    ...input,
    id: `sub-${Date.now()}`,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  store.unshift(item);
  writeStore(store);
  return item;
}

export function reviewModerationItem(
  id: string,
  decision: 'APPROVED' | 'REJECTED',
  reviewedBy: string
): ModerationItem | null {
  const store = readStore();
  const item = store.find((i) => i.id === id);
  if (!item) return null;
  item.status = decision;
  item.reviewedBy = reviewedBy;
  writeStore(store);
  return item;
}
