import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const dataPath = path.join(process.cwd(), 'src', 'data', 'collectedSongs.json');
  if (!fs.existsSync(dataPath)) {
    console.log('No collectedSongs.json found, skipping seed.');
    return;
  }

  const songs = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  console.log(`Seeding ${songs.length} songs into PostgreSQL...`);

  let seeded = 0;
  for (const s of songs) {
    const genreName = s.genre || 'Sarala Gee';
    const genreSlug = genreName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    const genre = await prisma.genre.upsert({
      where: { slug: genreSlug },
      update: { nameEn: genreName },
      create: { slug: genreSlug, nameEn: genreName },
    });

    const safeKeySignature = s.keySignature ? String(s.keySignature).trim().slice(0, 20) : null;

    const song = await prisma.song.upsert({
      where: { slug: s.slug },
      update: {
        titleEn: s.titleEn,
        titleSi: s.titleSi || null,
        releaseYear: s.releaseYear || null,
        durationSec: s.durationSec || null,
        keySignature: safeKeySignature,
        tempoBpm: s.tempoBpm || null,
        storyBehindEn: s.storyBehind || null,
        spotifyUrl: s.spotifyUrl || null,
        youtubeUrl: s.youtubeUrl || null,
        appleMusicUrl: s.appleMusicUrl || null,
        coverUrl: s.coverUrl || null,
      },
      create: {
        slug: s.slug,
        titleEn: s.titleEn,
        titleSi: s.titleSi || null,
        language: s.language || 'SINHALA',
        releaseYear: s.releaseYear || null,
        durationSec: s.durationSec || null,
        keySignature: safeKeySignature,
        tempoBpm: s.tempoBpm || null,
        storyBehindEn: s.storyBehind || null,
        spotifyUrl: s.spotifyUrl || null,
        youtubeUrl: s.youtubeUrl || null,
        appleMusicUrl: s.appleMusicUrl || null,
        coverUrl: s.coverUrl || null,
      },
    });

    await prisma.songGenre.upsert({
      where: { songId_genreId: { songId: song.id, genreId: genre.id } },
      update: {},
      create: { songId: song.id, genreId: genre.id },
    });

    if (s.lyrics) {
      await prisma.lyrics.upsert({
        where: { songId: song.id },
        update: {
          contentSi: s.lyrics.sinhala || null,
          contentRoman: s.lyrics.romanized || null,
        },
        create: {
          songId: song.id,
          contentSi: s.lyrics.sinhala || null,
          contentRoman: s.lyrics.romanized || null,
        },
      });
    }

    for (const ref of s.artists || []) {
      const artist = await prisma.artist.upsert({
        where: { slug: ref.slug },
        update: { nameEn: ref.nameEn, nameSi: ref.nameSi || null },
        create: {
          slug: ref.slug,
          nameEn: ref.nameEn,
          nameSi: ref.nameSi || null,
          photoUrl: ref.avatarUrl || s.coverUrl || null,
        },
      });
      await prisma.songArtist.upsert({
        where: { songId_artistId: { songId: song.id, artistId: artist.id } },
        update: {},
        create: { songId: song.id, artistId: artist.id, role: ref.role || 'PRIMARY' },
      });
    }

    seeded++;
  }

  console.log(`Seeded ${seeded} songs successfully.`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
