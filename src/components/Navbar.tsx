"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Menu, X, Compass, Flame, Users, Trophy, LayoutDashboard } from "lucide-react";

interface NavbarProps {
  onStartClick: () => void;
  myListCount: number;
}

export function Navbar({ onStartClick, myListCount }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#08090d]/80 backdrop-blur-xl transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo Neo-Brutalist */}
        <div className="flex items-center gap-3">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#D2FF00] to-[#a3e635] text-black font-black text-xl shadow-[0_0_20px_rgba(210,255,0,0.35)] transition-transform group-hover:scale-105 group-hover:rotate-[-3deg]">
              <span>†</span>
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D2FF00] opacity-75"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-black border border-[#D2FF00]"></span>
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold tracking-tight text-white text-lg sm:text-xl uppercase flex items-center gap-1.5">
                BEFORE<span className="text-[#D2FF00]">-</span>YOUR<span className="text-[#D2FF00]">-</span>DEATH
              </span>
              <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase -mt-1">
                BYD.LIFE // COLLECT MOMENTS
              </span>
            </div>
          </Link>
        </div>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-1 bg-[#12141c]/90 p-1.5 rounded-full border border-white/10 shadow-inner">
          <a
            href="#the-life-deck"
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold tracking-wide text-zinc-300 hover:text-white hover:bg-white/5 rounded-full transition-all"
          >
            <Flame className="w-3.5 h-3.5 text-[#D2FF00]" />
            Trending Lists
          </a>
          <a
            href="#categories"
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold tracking-wide text-zinc-300 hover:text-white hover:bg-white/5 rounded-full transition-all"
          >
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            Categories
          </a>
          <a
            href="#community"
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold tracking-wide text-zinc-300 hover:text-white hover:bg-white/5 rounded-full transition-all"
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            Community
          </a>
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#D2FF00] hover:text-black hover:bg-[#D2FF00] rounded-full transition-all font-mono"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Mi Dashboard
          </Link>
        </nav>

        {/* Action CTAs */}
        <div className="flex items-center gap-3">
          {/* Quick Counter Badge */}
          {myListCount > 0 && (
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1c1f2a] border border-[#D2FF00]/40 text-[#D2FF00] text-xs font-mono font-bold hover:bg-[#D2FF00]/10 transition-colors"
            >
              <span>LISTA:</span>
              <span className="bg-[#D2FF00] text-black px-1.5 py-0.2 rounded-full font-black text-[11px]">
                {myListCount}
              </span>
            </Link>
          )}

          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold tracking-wider text-zinc-200 uppercase hover:text-white hover:bg-white/5 rounded-xl border border-white/10 transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#D2FF00]" />
            Dashboard
          </Link>

          <button
            onClick={onStartClick}
            className="group relative inline-flex items-center justify-center gap-2 rounded-xl bg-[#D2FF00] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-black uppercase tracking-wider text-black transition-all hover:bg-[#bbf246] hover:shadow-[0_0_30px_rgba(210,255,0,0.5)] active:scale-95 border-2 border-black cursor-pointer"
          >
            <span>Crear Lista</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-zinc-400 hover:text-white md:hidden rounded-lg bg-zinc-900 border border-white/10 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/10 bg-[#0d0f15] px-4 py-6 space-y-3">
          <Link
            href="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#D2FF00] text-black text-sm font-black uppercase tracking-wider"
          >
            <span className="flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Ir a Mi Dashboard
            </span>
            <span className="bg-black text-[#D2FF00] px-2 py-0.5 rounded-full text-xs font-mono">
              {myListCount} metas
            </span>
          </Link>
          <a
            href="#the-life-deck"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900/80 text-sm font-bold text-zinc-200 border border-white/5"
          >
            <Flame className="w-4 h-4 text-[#D2FF00]" />
            Trending Lists
          </a>
          <a
            href="#categories"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900/80 text-sm font-bold text-zinc-200 border border-white/5"
          >
            <Compass className="w-4 h-4 text-purple-400" />
            Categories
          </a>
          <a
            href="#community"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900/80 text-sm font-bold text-zinc-200 border border-white/5"
          >
            <Users className="w-4 h-4 text-emerald-400" />
            Live Community
          </a>
        </div>
      )}
    </header>
  );
}
