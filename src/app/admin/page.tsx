'use client';

import React, { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Upload,
  CheckCircle,
  XCircle,
  Sparkles,
  Download,
  Lock,
  LogOut,
  PlusCircle,
} from 'lucide-react';

interface AuthUser {
  email: string;
  name: string;
  role: 'ADMIN' | 'MODERATOR';
}

interface ModerationItem {
  id: string;
  title: string;
  artist: string;
  submittedBy: string;
  type: string;
  status: string;
}

function AdminTabSync({
  onSelect,
}: {
  onSelect: (tab: 'moderation' | 'add-song' | 'import' | 'ai-queue') => void;
}) {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');
  useEffect(() => {
    if (tab === 'moderation' || tab === 'add-song' || tab === 'import' || tab === 'ai-queue') {
      onSelect(tab);
    }
  }, [tab, onSelect]);
  return null;
}

export default function AdminCmsPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeSection, setActiveSection] = useState<'moderation' | 'add-song' | 'import' | 'ai-queue'>('moderation');
  const [datasetStats, setDatasetStats] = useState({ totalSongs: 1095, totalArtists: 350, genresCount: 6 });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<{ fileName: string; rowCount: number; sample: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [queueItems, setQueueItems] = useState<ModerationItem[]>([]);

  // New Song Form
  const [newSong, setNewSong] = useState({
    titleEn: '',
    titleSi: '',
    artistName: '',
    genre: 'Sarala Gee',
    releaseYear: '2026',
    keySignature: 'Am',
    sinhalaLyrics: '',
    romanizedLyrics: '',
  });
  const [isSubmittingSong, setIsSubmittingSong] = useState(false);

  const loadProtectedData = async () => {
    try {
      const [modRes, dsRes] = await Promise.all([
        fetch('/api/admin/moderation'),
        fetch('/api/dataset'),
      ]);
      if (modRes.ok) {
        const m = await modRes.json();
        setQueueItems(m.items || []);
      }
      if (dsRes.ok) {
        const d = await dsRes.json();
        setDatasetStats({
          totalSongs: d.totalSongs || 0,
          totalArtists: d.totalArtists || 0,
          genresCount: Object.keys(d.genresBreakdown || {}).length,
        });
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          setUser(data.user);
          loadProtectedData();
        }
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setLoginError(data.error || 'Authentication failed.');
      } else {
        setUser(data.user);
        loadProtectedData();
      }
    } catch {
      setLoginError('Network error during login.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setQueueItems([]);
  };

  const handleDecision = async (id: string, title: string, decision: 'APPROVED' | 'REJECTED') => {
    const res = await fetch('/api/admin/moderation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, decision }),
    });
    if (res.ok) {
      const data = await res.json();
      setQueueItems(data.remaining || []);
      showToast(`${decision}: "${title}"`);
    }
  };

  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingSong(true);
    try {
      const res = await fetch('/api/songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSong),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Published "${data.song.titleEn}" to catalog (/songs/${data.song.slug})`);
        setNewSong({
          titleEn: '',
          titleSi: '',
          artistName: '',
          genre: 'Sarala Gee',
          releaseYear: '2026',
          keySignature: 'Am',
          sinhalaLyrics: '',
          romanizedLyrics: '',
        });
        loadProtectedData();
      } else {
        showToast(data.error || 'Failed to add song.');
      }
    } finally {
      setIsSubmittingSong(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    let rowCount = 0;
    if (file.name.endsWith('.json')) {
      try {
        const parsed = JSON.parse(text);
        rowCount = Array.isArray(parsed) ? parsed.length : 1;
      } catch {
        rowCount = 0;
      }
    } else {
      rowCount = Math.max(0, text.trim().split(/\r?\n/).length - 1);
    }
    setImportPreview({ fileName: file.name, rowCount, sample: text.slice(0, 260) });
  };

  if (!authChecked) {
    return (
      <div className="max-w-md mx-auto py-24 text-center text-slate-400 text-sm">
        Verifying CMS session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-16 px-4">
        <div className="glass-panel rounded-3xl p-8 border border-cyan-500/30 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-white font-outfit">CeyLyrics CMS Sign In</h1>
            <p className="text-xs text-slate-400">
              Role-based access required for song ingestion, moderation, and catalog mutations.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-300 font-semibold mb-1">Admin / Moderator Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@ceylyrics.com"
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 font-semibold mb-1">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            {loginError && (
              <div className="p-2.5 bg-rose-500/15 border border-rose-500/40 rounded-xl text-xs text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 font-bold text-xs rounded-xl hover:opacity-95 transition-opacity disabled:opacity-60"
            >
              {isLoggingIn ? 'Signing in...' : 'Sign In to CMS'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Suspense fallback={null}>
        <AdminTabSync onSelect={setActiveSection} />
      </Suspense>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
            <ShieldCheck className="w-4 h-4" /> CeyLyrics Enterprise CMS
          </div>
          <h1 className="text-3xl font-extrabold text-white font-outfit mt-1">
            Content Operations &amp; Moderation Desk
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold">
            {user.role}: {user.email}
          </span>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 rounded-xl text-xs font-semibold flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-xs text-emerald-200 font-semibold">
          {toastMsg}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-semibold">Total Songs Index</div>
          <div className="text-2xl font-extrabold text-white font-outfit">{datasetStats.totalSongs.toLocaleString()}</div>
          <div className="text-[10px] text-emerald-400">Live Catalog</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-semibold">Pending Moderation</div>
          <div className="text-2xl font-extrabold text-amber-400 font-outfit">{queueItems.length}</div>
          <div className="text-[10px] text-amber-300">Requires Moderator Review</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-semibold">Indexed Artists</div>
          <div className="text-2xl font-extrabold text-cyan-400 font-outfit">{datasetStats.totalArtists.toLocaleString()}</div>
          <div className="text-[10px] text-cyan-300">Phonetic Search Ready</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-semibold">Active Genres</div>
          <div className="text-2xl font-extrabold text-purple-400 font-outfit">{datasetStats.genresCount}</div>
          <div className="text-[10px] text-slate-400">Exportable via Open API</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveSection('moderation')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSection === 'moderation'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          Community Review Queue ({queueItems.length})
        </button>

        <button
          onClick={() => setActiveSection('add-song')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSection === 'add-song'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          <PlusCircle className="w-3.5 h-3.5" /> Add New Song
        </button>

        <button
          onClick={() => setActiveSection('import')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSection === 'import'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          Bulk CSV/JSON Importer
        </button>

        <button
          onClick={() => setActiveSection('ai-queue')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSection === 'ai-queue'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          AI Duplicate &amp; Quality Queue
        </button>
      </div>

      {activeSection === 'moderation' && (
        <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden space-y-4 p-6">
          <h3 className="text-base font-bold text-white">Pending Community Submissions</h3>

          {queueItems.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              All pending submissions have been moderated!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 uppercase text-[10px]">
                    <th className="py-3 px-4">Song Title</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Contributor</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {queueItems.map((item) => (
                    <tr key={item.id} className="hover:bg-white/5">
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {item.title} <span className="text-slate-400 font-normal">({item.artist})</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 rounded text-[10px]">
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 font-mono">@{item.submittedBy}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDecision(item.id, item.title, 'APPROVED')}
                            className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg font-bold text-[11px] flex items-center gap-1 hover:bg-emerald-500/30"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => handleDecision(item.id, item.title, 'REJECTED')}
                            className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-lg font-bold text-[11px] flex items-center gap-1 hover:bg-rose-500/30"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeSection === 'add-song' && (
        <form onSubmit={handleAddSong} className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <h3 className="text-base font-bold text-white">Publish New Song to Catalog</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="English / Singlish Title *"
              value={newSong.titleEn}
              onChange={(e) => setNewSong({ ...newSong, titleEn: e.target.value })}
              className="bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Sinhala Title (සිංහල)"
              value={newSong.titleSi}
              onChange={(e) => setNewSong({ ...newSong, titleSi: e.target.value })}
              className="bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white font-sinhala"
            />
            <input
              type="text"
              required
              placeholder="Primary Artist *"
              value={newSong.artistName}
              onChange={(e) => setNewSong({ ...newSong, artistName: e.target.value })}
              className="bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Genre (e.g. Sarala Gee)"
              value={newSong.genre}
              onChange={(e) => setNewSong({ ...newSong, genre: e.target.value })}
              className="bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="number"
              placeholder="Release Year"
              value={newSong.releaseYear}
              onChange={(e) => setNewSong({ ...newSong, releaseYear: e.target.value })}
              className="bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Key (e.g. Am)"
              value={newSong.keySignature}
              onChange={(e) => setNewSong({ ...newSong, keySignature: e.target.value })}
              className="bg-slate-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              required
              rows={5}
              placeholder="Sinhala Unicode Lyrics *"
              value={newSong.sinhalaLyrics}
              onChange={(e) => setNewSong({ ...newSong, sinhalaLyrics: e.target.value })}
              className="bg-slate-900 border border-white/15 rounded-xl p-3.5 text-sm text-white font-sinhala"
            />
            <textarea
              rows={5}
              placeholder="Singlish Romanized Lyrics"
              value={newSong.romanizedLyrics}
              onChange={(e) => setNewSong({ ...newSong, romanizedLyrics: e.target.value })}
              className="bg-slate-900 border border-white/15 rounded-xl p-3.5 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmittingSong}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 font-bold text-xs rounded-xl"
          >
            {isSubmittingSong ? 'Publishing...' : 'Publish Song'}
          </button>
        </form>
      )}

      {activeSection === 'import' && (
        <div className="glass-panel p-8 rounded-2xl border border-white/10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-cyan-400" /> Bulk Songs &amp; Chords CSV/JSON Ingestion
            </h3>
            <a
              href="/api/dataset?export=true"
              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-xs text-cyan-300 font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Current Dataset JSON
            </a>
          </div>
          <p className="text-xs text-slate-300">
            Select a `.csv`, `.json`, or `.lrc` file to validate and preview rows before ingestion.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json,.lrc"
            onChange={handleFileUpload}
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/20 rounded-2xl p-10 text-center space-y-3 bg-slate-900/50 hover:border-cyan-500/50 transition-colors cursor-pointer"
          >
            <Upload className="w-10 h-10 text-cyan-400 mx-auto" />
            <div className="text-xs font-semibold text-white">Click to select a catalog CSV, JSON, or LRC file</div>
            <div className="text-[10px] text-slate-400">Supports .csv, .json, .lrc format</div>
          </div>

          {importPreview && (
            <div className="p-4 bg-slate-900 border border-cyan-500/30 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between text-cyan-300 font-bold">
                <span>Loaded: {importPreview.fileName}</span>
                <span>{importPreview.rowCount} record(s) detected</span>
              </div>
              <pre className="text-[11px] text-slate-300 overflow-x-auto whitespace-pre-wrap">{importPreview.sample}...</pre>
            </div>
          )}
        </div>
      )}

      {activeSection === 'ai-queue' && (
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" /> AI Duplicate &amp; Metadata Health Check
          </h3>
          <div className="p-4 bg-purple-950/20 border border-purple-500/30 rounded-xl text-xs space-y-2">
            <div className="font-semibold text-purple-300">Catalog Deduplication Active</div>
            <p className="text-slate-300">
              All {datasetStats.totalSongs.toLocaleString()} indexed songs across {datasetStats.totalArtists.toLocaleString()} artists are deduplicated by unique slug and ready for phonetic/semantic search.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
