'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Database, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Sparkles, 
  Users, 
  FileText,
  Clock,
  Layers,
  AlertTriangle
} from 'lucide-react';
import { MOCK_SONGS } from '@/data/mockData';

export default function AdminCmsPage() {
  const [activeSection, setActiveSection] = useState<'moderation' | 'import' | 'ai-queue'>('moderation');
  const [queueItems, setQueueItems] = useState([
    { id: 'item-1', title: 'Aadara Hasakemi', artist: 'H. R. Jothipala', submittedBy: 'kamal_perera', type: 'Chords Submission', status: 'PENDING' },
    { id: 'item-2', title: 'Sanda Mithuri', artist: 'Sunil Santha', submittedBy: 'nuwan_d', type: 'Tamil Translation', status: 'PENDING' },
    { id: 'item-3', title: 'Ran Kenden', artist: 'Nanda Malini', submittedBy: 'sunil_lk', type: 'Metadata Edit', status: 'PENDING' }
  ]);

  const handleApprove = (id: string) => {
    setQueueItems(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
            <ShieldCheck className="w-4 h-4" /> CeyLyrics Enterprise CMS
          </div>
          <h1 className="text-3xl font-extrabold text-white font-outfit mt-1">
            Content Operations & Moderation Desk
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> CMS System Healthy
          </span>
        </div>
      </div>

      {/* Admin Stat Ticker */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-semibold">Total Songs Index</div>
          <div className="text-2xl font-extrabold text-white font-outfit">104,250</div>
          <div className="text-[10px] text-emerald-400">+120 added this week</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-semibold">Pending Moderation</div>
          <div className="text-2xl font-extrabold text-amber-400 font-outfit">{queueItems.length}</div>
          <div className="text-[10px] text-amber-300">Requires Moderator Review</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-semibold">AI Auto-Tagged</div>
          <div className="text-2xl font-extrabold text-cyan-400 font-outfit">98.4%</div>
          <div className="text-[10px] text-cyan-300">Vector Embeddings Synced</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-semibold">Active Contributors</div>
          <div className="text-2xl font-extrabold text-purple-400 font-outfit">1,420</div>
          <div className="text-[10px] text-slate-400">Verified Editors & Translators</div>
        </div>
      </div>

      {/* Moderation Desk Navigation */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4">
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
          onClick={() => setActiveSection('import')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSection === 'import'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          Bulk CSV Song Importer
        </button>

        <button
          onClick={() => setActiveSection('ai-queue')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSection === 'ai-queue'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
          }`}
        >
          AI Duplicate & Quality Queue
        </button>
      </div>

      {/* SECTION 1: MODERATION QUEUE TABLE */}
      {activeSection === 'moderation' && (
        <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden space-y-4 p-6">
          <h3 className="text-base font-bold text-white">Pending Community Submissions</h3>
          
          {queueItems.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              All pending submissions have been moderated! Great job.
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
                            onClick={() => handleApprove(item.id)}
                            className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg font-bold text-[11px] flex items-center gap-1 hover:bg-emerald-500/30"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => handleApprove(item.id)}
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

      {/* SECTION 2: BULK CSV IMPORTER */}
      {activeSection === 'import' && (
        <div className="glass-panel p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-cyan-400" /> Bulk Songs & Chords CSV Ingestion
          </h3>
          <p className="text-xs text-slate-300">
            Upload CSV/JSON data files containing titles, Sinhala Unicode text, Romanized transliterations, artist IDs, and ChordPro strings.
          </p>

          <div className="border-2 border-dashed border-white/20 rounded-2xl p-10 text-center space-y-3 bg-slate-900/50 hover:border-cyan-500/50 transition-colors cursor-pointer">
            <Upload className="w-10 h-10 text-cyan-400 mx-auto" />
            <div className="text-xs font-semibold text-white">Drag & Drop catalog CSV file here or click to browse</div>
            <div className="text-[10px] text-slate-400">Supports .csv, .json, .lrc format (Max 50MB)</div>
          </div>
        </div>
      )}

      {/* SECTION 3: AI QUEUE */}
      {activeSection === 'ai-queue' && (
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" /> AI Duplicate & Metadata Health Check
          </h3>
          <div className="p-4 bg-purple-950/20 border border-purple-500/30 rounded-xl text-xs space-y-2">
            <div className="font-semibold text-purple-300">No duplicate songs found!</div>
            <p className="text-slate-300">Vector similarity score threshold set to 0.96. All 104,250 catalog entries possess unique audio/text embeddings.</p>
          </div>
        </div>
      )}

    </div>
  );
}
