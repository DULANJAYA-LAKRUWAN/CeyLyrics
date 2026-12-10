'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CreditCard,
  Crown,
  Globe,
  Mic2,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  BillingCycle,
  CurrencyCode,
  PlanId,
  PRICING_TIERS,
} from '@/lib/monetizationData';

interface ProStatusResponse {
  isPro: boolean;
  demoModeEnabled: boolean;
  session?: {
    plan: string;
    billingCycle: string;
    currency: string;
    provider: string;
    email: string;
  } | null;
}

export default function PricingPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('LKR');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<ProStatusResponse | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  async function refreshStatus() {
    try {
      const res = await fetch('/api/pro/status');
      if (res.ok) {
        const data = (await res.json()) as ProStatusResponse;
        setStatus(data);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    refreshStatus();

    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('status');
    const provider = params.get('provider');
    const sessionId = params.get('session_id');
    const orderId = params.get('order');

    if (paymentStatus === 'success' && (provider === 'stripe' || provider === 'payhere')) {
      setFeedback('Verifying your payment and activating CeyLyrics Pro...');
      fetch('/api/checkout/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, sessionId, orderId }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data?.success && data?.isPro) {
            setFeedback('Payment verified! Your CeyLyrics Pro membership is now active.');
            refreshStatus();
          } else {
            setFeedback(data?.error || 'Payment verification is pending. Please refresh shortly.');
          }
        })
        .catch(() => setFeedback('Could not verify payment right now. Please refresh.'));
    } else if (paymentStatus === 'cancelled') {
      setFeedback('Checkout was cancelled. No charges were made.');
    }
  }, []);

  async function handleCheckout(planId: Exclude<PlanId, 'free'>, provider: 'payhere' | 'stripe') {
    setLoadingPlan(`${planId}-${provider}`);
    setFeedback(null);
    try {
      const endpoint = provider === 'payhere' ? '/api/checkout/payhere' : '/api/checkout/stripe';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: planId,
          billingCycle,
          currency: provider === 'payhere' ? 'LKR' : 'USD',
          email: email.trim() || undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback(data?.error || 'Checkout initialization failed.');
        return;
      }

      if (data.configured && data.checkoutUrl) {
        if (provider === 'stripe') {
          window.location.href = data.checkoutUrl;
          return;
        }
        if (provider === 'payhere' && data.fields) {
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = data.checkoutUrl;
          Object.entries(data.fields as Record<string, string>).forEach(([k, v]) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = k;
            input.value = v;
            form.appendChild(input);
          });
          document.body.appendChild(form);
          form.submit();
          return;
        }
      }

      setFeedback(
        data.message ||
          `Gateway preview ready (${data.planName}). Add live merchant keys in .env or activate Instant Sandbox Pro below.`
      );
    } catch {
      setFeedback('Network error while preparing checkout.');
    } finally {
      setLoadingPlan(null);
    }
  }

  async function handleSandboxToggle(activate: boolean, planId: Exclude<PlanId, 'free'> = 'pro') {
    setLoadingPlan('sandbox');
    setFeedback(null);
    try {
      const res = await fetch('/api/pro/status', {
        method: activate ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: activate
          ? JSON.stringify({ plan: planId, billingCycle, currency, email: email.trim() || 'member@ceylyrics.com' })
          : undefined,
      });
      const data = await res.json();
      if (res.ok) {
        await refreshStatus();
        setFeedback(
          activate
            ? `CeyLyrics ${planId.toUpperCase()} Sandbox activated! Ads are now hidden and Pro exports are unlocked.`
            : 'Returned to Free Tier.'
        );
      } else {
        setFeedback(data?.error || 'Could not update Pro status.');
      }
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
          <Crown className="w-4 h-4 text-amber-400" />
          CeyLyrics Pro, Artist B2B &amp; Enterprise API
        </div>
        <h1 className="text-3xl sm:text-5xl font-outfit font-extrabold text-white tracking-tight">
          Built for Sri Lankan Musicians,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-300">
            Creators &amp; Diaspora
          </span>
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Start free with 1,095+ Sinhala lyrics &amp; chords. Upgrade for ad-free stage mode, printable PDF chord
          sheets, and PayHere (LKR) or Stripe (USD) billing.
        </p>

        {/* Currency + Billing Controls */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
          <div className="inline-flex rounded-xl bg-slate-900 border border-white/10 p-1">
            {(['LKR', 'USD'] as CurrencyCode[]).map((c) => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  currency === c ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {c === 'LKR' ? '🇱🇰 Sri Lanka (LKR)' : '🌍 Global (USD)'}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-slate-900 border border-white/10 p-1">
            {(['monthly', 'yearly'] as BillingCycle[]).map((cycle) => (
              <button
                key={cycle}
                onClick={() => setBillingCycle(cycle)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  billingCycle === cycle ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {cycle === 'monthly' ? 'Monthly' : 'Yearly (Save ~23%)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Status / Feedback Banner */}
      {(status?.isPro || feedback) && (
        <div className="max-w-3xl mx-auto rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            {status?.isPro && (
              <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Active Plan: CeyLyrics {status.session?.plan?.toUpperCase()} ({status.session?.provider})
              </p>
            )}
            {feedback && <p className="text-xs text-slate-200">{feedback}</p>}
          </div>
          {status?.isPro && (
            <button
              onClick={() => handleSandboxToggle(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-white/10"
            >
              Reset to Free
            </button>
          )}
        </div>
      )}

      {/* Optional Receipt Email */}
      <div className="max-w-md mx-auto">
        <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5 text-center">
          Billing Email (Optional for Receipt &amp; API Key)
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PRICING_TIERS.map((tier) => {
          const price =
            currency === 'LKR'
              ? billingCycle === 'yearly'
                ? `LKR ${tier.priceLkrYearly.toLocaleString()}`
                : `LKR ${tier.priceLkrMonthly.toLocaleString()}`
              : billingCycle === 'yearly'
                ? `$${tier.priceUsdYearly}`
                : `$${tier.priceUsdMonthly}`;

          const isPaid = tier.id !== 'free';

          return (
            <div
              key={tier.id}
              className={`rounded-2xl p-6 flex flex-col justify-between gap-6 border ${
                tier.highlighted
                  ? 'bg-gradient-to-b from-cyan-500/15 to-slate-900/90 border-cyan-500/50 shadow-lg shadow-cyan-500/10'
                  : 'glass-panel border-white/10'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-white">{tier.name}</h2>
                  {tier.badge && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      {tier.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">{tier.tagline}</p>
                <div className="pt-2 border-t border-white/10">
                  <span className="text-3xl font-extrabold text-white">{price}</span>
                  {isPaid && (
                    <span className="text-xs text-slate-400 ml-1">
                      / {billingCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  )}
                </div>
                <ul className="space-y-2.5 pt-2">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-slate-200">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {!isPaid ? (
                <Link
                  href="/songs"
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold text-center border border-white/10 transition-colors"
                >
                  Explore Free Catalog
                </Link>
              ) : (
                <div className="space-y-2">
                  <button
                    onClick={() => handleCheckout(tier.id as Exclude<PlanId, 'free'>, 'payhere')}
                    disabled={loadingPlan !== null}
                    className="w-full py-2.5 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    Pay with PayHere (LKR / eZ Cash / Koko)
                  </button>
                  <button
                    onClick={() => handleCheckout(tier.id as Exclude<PlanId, 'free'>, 'stripe')}
                    disabled={loadingPlan !== null}
                    className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-white text-xs font-semibold border border-white/15 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-cyan-400" />
                    Pay with Stripe (USD Card)
                  </button>
                  {status?.demoModeEnabled && (
                    <button
                      onClick={() => handleSandboxToggle(true, tier.id as Exclude<PlanId, 'free'>)}
                      disabled={loadingPlan !== null}
                      className="w-full py-1.5 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-[11px] font-semibold border border-amber-500/30 flex items-center justify-center gap-1 transition-colors"
                    >
                      <Zap className="w-3 h-3" />
                      Instant Sandbox Preview
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Value & Trust Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-2">
          <Mic2 className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-white">Copyright-Safe Growth</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            YouTube Shorts (15–30s) funnel listeners to CeyLyrics.com, while verified indie Sri Lankan artists get
            analytics &amp; direct ticket/merch links.
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-bold text-white">Local + Diaspora Ready</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            PayHere supports Sri Lankan cards, LankaQR, eZ Cash &amp; Koko in LKR, while Stripe handles global USD
            cards seamlessly.
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Real Utility for Musicians</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Stage-ready key transposition, Capo calculator, clean PDF print sheets, and .LRC/.SRT exports built for real
            performers &amp; creators.
          </p>
        </div>
      </div>
    </div>
  );
}
