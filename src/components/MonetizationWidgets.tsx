'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Check, Crown, ExternalLink, Guitar, Sparkles, Volume2 } from 'lucide-react';
import { getAffiliateGear } from '@/lib/monetizationData';
import { useProStatusContext } from '@/components/ProStatusProvider';

export interface ProStatusState {
  loaded: boolean;
  isPro: boolean;
  plan?: string;
}

export function useProStatus(): ProStatusState {
  const ctx = useProStatusContext();
  const [fallback, setFallback] = useState<ProStatusState>({ loaded: false, isPro: false });

  useEffect(() => {
    if (ctx) return;
    let active = true;
    fetch('/api/pro/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setFallback({
          loaded: true,
          isPro: Boolean(data?.isPro),
          plan: data?.session?.plan,
        });
      })
      .catch(() => {
        if (active) setFallback({ loaded: true, isPro: false });
      });

    return () => {
      active = false;
    };
  }, [ctx]);

  return ctx ?? fallback;
}

export function AdSlot({ slotLabel = 'Sponsored · Music Partners', compact = false }: { slotLabel?: string; compact?: boolean }) {
  const { loaded, isPro } = useProStatus();

  if (loaded && isPro) {
    return null;
  }

  return (
    <div
      data-ad-slot="true"
      className={`no-print rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 ${
        compact ? 'min-h-[76px]' : 'min-h-[104px]'
      }`}
    >
      <div className="space-y-1 text-center sm:text-left">
        <span className="inline-block text-[10px] uppercase tracking-widest text-slate-500 font-semibold">
          {slotLabel}
        </span>
        <p className="text-xs text-slate-300">
          Keep CeyLyrics free for Sri Lankan music lovers — or remove all ads &amp; unlock PDF Chord Sheets.
        </p>
      </div>
      <Link
        href="/pricing"
        className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-colors"
      >
        <Crown className="w-3.5 h-3.5" />
        Go Ad-Free · LKR 490/mo
      </Link>
    </div>
  );
}

export function AffiliateGearStrip({ suggestedCapo = 0 }: { suggestedCapo?: number }) {
  const gear = getAffiliateGear(suggestedCapo);

  return (
    <section
      data-affiliate-strip="true"
      className="no-print glass-panel rounded-2xl p-6 border border-white/10 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Guitar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Play This Track Like a Pro</h3>
            <p className="text-[11px] text-slate-400">
              Curated acoustic &amp; studio gear · Affiliate links help support CeyLyrics
            </p>
          </div>
        </div>
        <Link
          href="/pricing"
          className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Unlock Pro Stage Tools
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {gear.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="group rounded-xl bg-slate-900/70 hover:bg-slate-800/80 border border-white/10 hover:border-cyan-500/40 p-3.5 flex flex-col justify-between gap-2.5 transition-all"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                <span>{item.category}</span>
                <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
              </div>
              <p className="text-xs font-bold text-white leading-snug group-hover:text-cyan-300 transition-colors">
                {item.name}
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">{item.reason}</p>
            </div>
            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-emerald-400">{item.priceLkr}</span>
              <span className="text-slate-400">{item.priceUsd}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function ProUpgradeBanner() {
  const { loaded, isPro, plan } = useProStatus();

  if (loaded && isPro) {
    return (
      <div className="rounded-2xl bg-gradient-to-r from-emerald-500/15 via-cyan-500/10 to-slate-900 border border-emerald-500/30 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Crown className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="text-sm font-bold text-white">
              CeyLyrics {plan === 'artist' ? 'Artist Pro' : plan === 'api' ? 'Enterprise API' : 'Pro'} Active
            </p>
            <p className="text-xs text-slate-300">
              Ad-free mode, printable stage chord sheets, unlimited AI search &amp; .LRC/.SRT exports are unlocked.
            </p>
          </div>
        </div>
        <Link
          href="/pricing"
          className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline"
        >
          Manage Plan
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gradient-to-r from-cyan-500/15 via-blue-600/10 to-amber-500/10 border border-cyan-500/30 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shrink-0">
          <Volume2 className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white">Upgrade to CeyLyrics Pro — LKR 490/mo or $4.99/mo</p>
          <p className="text-xs text-slate-300">
            Printable PDF chord sheets, unlimited offline gig setlists, ad-free karaoke &amp; PayHere / Stripe checkout.
          </p>
        </div>
      </div>
      <Link
        href="/pricing"
        className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors"
      >
        <Crown className="w-4 h-4" />
        View Pro Plans
      </Link>
    </div>
  );
}

const FREE_SETLIST_LIMIT = 5;
const SETLIST_STORAGE_KEY = 'ceylyrics_stage_setlist';

export function SaveToSetlistButton({ slug, title }: { slug: string; title: string }) {
  const { isPro } = useProStatus();
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [limitNotice, setLimitNotice] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(SETLIST_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as string[]) : [];
      if (Array.isArray(parsed)) setSavedSlugs(parsed);
    } catch {
      // ignore
    }
  }, []);

  const isSaved = savedSlugs.includes(slug);

  function toggleSave() {
    if (typeof window === 'undefined') return;
    setLimitNotice(false);
    if (isSaved) {
      const next = savedSlugs.filter((s) => s !== slug);
      localStorage.setItem(SETLIST_STORAGE_KEY, JSON.stringify(next));
      setSavedSlugs(next);
      return;
    }
    if (!isPro && savedSlugs.length >= FREE_SETLIST_LIMIT) {
      setLimitNotice(true);
      return;
    }
    const next = [...savedSlugs, slug];
    localStorage.setItem(SETLIST_STORAGE_KEY, JSON.stringify(next));
    setSavedSlugs(next);
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        onClick={toggleSave}
        title={`Save ${title} to Offline Stage Setlist`}
        className={`px-4 py-2 font-semibold text-xs rounded-xl flex items-center gap-2 border transition-colors ${
          isSaved
            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
            : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200'
        }`}
      >
        {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
        <span>{isSaved ? `In Setlist (${savedSlugs.length})` : 'Save to Setlist'}</span>
      </button>
      {limitNotice && (
        <Link
          href="/pricing"
          className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold"
        >
          Free limit (5/5) reached — Upgrade to Pro for Unlimited Setlists
        </Link>
      )}
    </div>
  );
}
