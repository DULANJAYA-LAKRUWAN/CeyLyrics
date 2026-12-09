'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Send, CheckCircle2, Music, Sparkles } from 'lucide-react';

export default function SubmitLyricsPage() {
  const [form, setForm] = useState({
    title: '',
    titleSi: '',
    artist: '',
    genre: 'Sarala Gee',
    keySignature: 'Am',
    type: 'Lyrics Submission',
    submittedBy: '',
    sinhalaLyrics: '',
    romanizedLyrics: '',
    chordPro: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Submission failed.');
      } else {
        setSubmittedId(data.submission.id);
      }
    } catch {
      setErrorMsg('Network error submitting lyrics.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="glass-panel rounded-3xl p-8 border border-emerald-500/40 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h1 className="text-2xl font-extrabold text-white font-outfit">Submission Queued for Review!</h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Thank you for contributing to the Sri Lankan Music Archive. Your submission (<code className="text-cyan-300">{submittedId}</code>) is now in the Admin Moderation Queue.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setSubmittedId(null);
                setForm({ ...form, title: '', titleSi: '', sinhalaLyrics: '', romanizedLyrics: '', chordPro: '' });
              }}
              className="px-4 py-2 bg-cyan-500 text-slate-950 font-bold text-xs rounded-xl"
            >
              Submit Another Song
            </button>
            <Link href="/songs" className="px-4 py-2 bg-white/10 text-white font-semibold text-xs rounded-xl">
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> Community Contributor Portal
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit">
          Submit Lyrics, Chords &amp; Transliterations
        </h1>
        <p className="text-slate-400 text-sm">
          Contribute verified Sinhala Unicode lyrics, Singlish transliterations, or ChordPro charts. Approved submissions are published directly to CeyLyrics.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Song Title (English / Singlish) *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Mandarame"
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Sinhala Title (සිංහල)</label>
            <input
              type="text"
              value={form.titleSi}
              onChange={(e) => setForm({ ...form, titleSi: e.target.value })}
              placeholder="e.g. මන්දාරමේ"
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white font-sinhala"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Artist Name *</label>
            <input
              type="text"
              required
              value={form.artist}
              onChange={(e) => setForm({ ...form, artist: e.target.value })}
              placeholder="e.g. Sesandu Dineth"
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Contributor Handle</label>
            <input
              type="text"
              value={form.submittedBy}
              onChange={(e) => setForm({ ...form, submittedBy: e.target.value })}
              placeholder="e.g. dulanjaya_lk"
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Genre</label>
            <select
              value={form.genre}
              onChange={(e) => setForm({ ...form, genre: e.target.value })}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            >
              <option value="Sarala Gee">Sarala Gee</option>
              <option value="Sinhala Pop Classics">Sinhala Pop Classics</option>
              <option value="Romantic Pop">Romantic Pop</option>
              <option value="Contemporary Pop">Contemporary Pop</option>
              <option value="Melancholic Ballad / Indie Pop">Melancholic Ballad / Indie Pop</option>
              <option value="Calypso & Baila">Calypso &amp; Baila</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Contribution Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            >
              <option value="Lyrics Submission">Lyrics Submission</option>
              <option value="Chords Submission">Chords Submission</option>
              <option value="Tamil Translation">Tamil Translation</option>
              <option value="Metadata Edit">Metadata Edit</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Sinhala Unicode Lyrics</label>
            <textarea
              rows={6}
              value={form.sinhalaLyrics}
              onChange={(e) => setForm({ ...form, sinhalaLyrics: e.target.value })}
              placeholder="සිංහල පදමාලාව මෙතනට..."
              className="w-full bg-slate-900 border border-white/15 rounded-xl p-3.5 text-sm text-white font-sinhala"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Singlish Romanized Lyrics</label>
            <textarea
              rows={6}
              value={form.romanizedLyrics}
              onChange={(e) => setForm({ ...form, romanizedLyrics: e.target.value })}
              placeholder="Romanized Singlish lines..."
              className="w-full bg-slate-900 border border-white/15 rounded-xl p-3.5 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Optional ChordPro Chart</label>
          <textarea
            rows={3}
            value={form.chordPro}
            onChange={(e) => setForm({ ...form, chordPro: e.target.value })}
            placeholder="[Am] Mandarame [F] ... [G] ..."
            className="w-full bg-slate-900 border border-white/15 rounded-xl p-3.5 text-sm text-white font-mono"
          />
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-500/15 border border-rose-500/40 rounded-xl text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 hover:opacity-95 disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          <span>{isSubmitting ? 'Submitting...' : 'Submit for Moderation'}</span>
        </button>
      </form>
    </div>
  );
}
