'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldCheck,
  LayoutDashboard,
  CheckSquare,
  Music,
  Users,
  BookOpen,
  Sparkles,
  Upload,
  PlusCircle,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export function AdminSidebar() {
  const pathname = usePathname();

  const menuGroups = [
    {
      title: 'CORE OPERATIONAL DESK',
      items: [
        { href: '/admin?tab=moderation', label: 'Community Queue', icon: CheckSquare, badge: 'Live' },
        { href: '/admin?tab=add-song', label: 'Publish New Song', icon: PlusCircle },
        { href: '/admin', label: 'CMS Overview', icon: LayoutDashboard },
      ],
    },
    {
      title: 'AI ENGINE & BULK TOOLS',
      items: [
        { href: '/admin?tab=import', label: 'Bulk CSV / JSON Preview', icon: Upload },
        { href: '/admin?tab=ai-queue', label: 'AI Quality Queue', icon: Sparkles },
      ],
    },
    {
      title: 'PUBLIC DIRECTORIES',
      items: [
        { href: '/songs', label: 'Songs Directory', icon: Music },
        { href: '/artists', label: 'Artists & Composers', icon: Users },
        { href: '/encyclopedia', label: 'Encyclopedia Content', icon: BookOpen },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-[#090D16] border-r border-white/10 flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none">
      
      {/* Brand Header */}
      <div className="p-5 border-b border-white/10 space-y-2">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-outfit font-extrabold text-base tracking-tight text-white">CEY</span>
              <span className="font-outfit font-extrabold text-base tracking-tight text-cyan-400">ADMIN</span>
            </div>
            <span className="text-[10px] font-mono text-purple-400">Enterprise CMS v2.4</span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="p-4 space-y-6 overflow-y-auto flex-1">
        {menuGroups.map((group, idx) => (
          <div key={idx} className="space-y-1.5">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3">
              {group.title}
            </h4>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded text-[9px] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Return link */}
      <div className="p-4 border-t border-white/10 bg-slate-950/60">
        <Link
          href="/"
          className="flex items-center justify-between px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
            <span>Public Platform</span>
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
        </Link>
      </div>

    </aside>
  );
}
