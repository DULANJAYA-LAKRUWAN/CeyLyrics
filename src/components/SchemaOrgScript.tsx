import React from 'react';
import { Song } from '@/data/mockData';

interface SchemaOrgProps {
  song: Song;
}

export function SchemaOrgScript({ song }: SchemaOrgProps) {
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    "name": song.titleEn,
    "alternateName": song.titleSi,
    "inLanguage": song.language === 'SINHALA' ? 'si' : 'en',
    "datePublished": song.releaseYear.toString(),
    "duration": `PT${Math.floor(song.durationSec / 60)}M${song.durationSec % 60}S`,
    "byArtist": song.artists.map(a => ({
      "@type": "MusicGroup",
      "name": a.nameEn,
      "alternateName": a.nameSi
    })),
    "composer": song.composers.map(c => ({
      "@type": "Person",
      "name": c.nameEn,
      "alternateName": c.nameSi
    })),
    "lyricist": song.lyricists.map(l => ({
      "@type": "Person",
      "name": l.nameEn,
      "alternateName": l.nameSi
    })),
    "inAlbum": song.album ? {
      "@type": "MusicAlbum",
      "name": song.album.titleEn,
      "image": song.album.coverUrl
    } : undefined,
    "genre": song.genre,
    "lyrics": {
      "@type": "Lyrics",
      "text": song.lyrics.sinhala
    }
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `Who sang ${song.titleEn}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `${song.titleEn} (${song.titleSi}) was sung by ${song.artists.map(a => a.nameEn).join(', ')}.`
        }
      },
      {
        "@type": "Question",
        "name": `What key is ${song.titleEn} in?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `${song.titleEn} is composed in the key of ${song.keySignature} with a tempo of ${song.tempoBpm} BPM.`
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
