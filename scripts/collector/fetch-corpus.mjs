import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CACHE_DIR = path.join(__dirname, 'cache');
const CORPUS_CACHE_FILE = path.join(CACHE_DIR, 'lyrics_sinhala_songs.json');

const CORPUS_URL = 'https://raw.githubusercontent.com/ThaminduDilshan/Sinhala-Lyrics-Corpus/master/lyrics_sinhala_songs.json';

export async function fetchCorpus() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }

  if (fs.existsSync(CORPUS_CACHE_FILE)) {
    console.log('✅ Using cached Sinhala Lyrics Corpus:', CORPUS_CACHE_FILE);
    const content = fs.readFileSync(CORPUS_CACHE_FILE, 'utf-8');
    return JSON.parse(content);
  }

  console.log(`🌐 Downloading Sinhala Lyrics Corpus from ${CORPUS_URL}...`);
  try {
    const res = await fetch(CORPUS_URL);
    if (!res.ok) {
      throw new Error(`Failed to fetch corpus: ${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    fs.writeFileSync(CORPUS_CACHE_FILE, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`✅ Downloaded and cached ${data.length} songs to ${CORPUS_CACHE_FILE}`);
    return data;
  } catch (error) {
    console.error('❌ Error downloading corpus:', error);
    throw error;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fetchCorpus().then((data) => {
    console.log(`Total songs retrieved: ${data.length}`);
  });
}
