import React from 'react';
import { Song } from '@/data/mockData';

interface SchemaOrgProps {
  song: Song;
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function SchemaOrgScript({ song }: SchemaOrgProps) {
  const languageCode =
    song.language === 'SINHALA' ? 'si' : song.language === 'TAMIL' ? 'ta' : 'en';
  const durationIso =
    Number.isFinite(song.durationSec) && song.durationSec > 0
      ? `PT${Math.floor(song.durationSec / 60)}M${song.durationSec % 60}S`
      : undefined;

  const schemaData = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    "name": song.titleEn,
    "alternateName": song.titleSi,
    "inLanguage": languageCode,
    "datePublished": song.releaseYear > 0 ? song.releaseYear.toString() : undefined,
    "duration": durationIso,
    "byArtist": song.artists.map(a => ({
      "@type": "MusicGroup",
      "name": a.nameEn,
      "alternateName": a.nameSi
    })),
    "inAlbum": song.album ? {
      "@type": "MusicAlbum",
      "name": song.album.titleEn,
      "image": song.album.coverUrl
    } : undefined,
    "genre": song.genre,
    "recordingOf": {
      "@type": "MusicComposition",
      "name": song.titleEn,
      "inLanguage": languageCode,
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
      "lyrics": {
        "@type": "CreativeWork",
        "text": song.lyrics.sinhala,
        "inLanguage": languageCode
      }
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
        dangerouslySetInnerHTML={{ __html: safeJsonLd(schemaData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
      />
    </>
  );
}
