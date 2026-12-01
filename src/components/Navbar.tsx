"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X, Compass, Flame, Users, LayoutDashboard } from "lucide-react";

interface NavbarProps {
  onStartClick?: () => void;
  myListCount: number;
}

export function Navbar({ myListCount }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#08090d]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Brand Logo Compacto */}
        <Link href="/" className="group flex items-center gap-2 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D2FF00] text-black font-black text-lg shadow-[0_0_16px_rgba(210,255,0,0.3)] transition-transform group-hover:scale-105">
            †
          </div>
          <span className="font-extrabold tracking-tight text-white text-base sm:text-lg uppercase truncate">
            <span className="sm:hidden">BYD<span className="text-[#D2FF00]">.</span></span>
            <span className="hidden sm:inline">
              BEFORE<span className="text-[#D2FF00]">-</span>YOUR<span className="text-[#D2FF00]">-</span>DEATH
            </span>
          </span>
        </Link>

        {/* Center Nav Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-1 bg-[#12141c]/90 p-1 rounded-full border border-white/10">
          <a
            href="#the-life-deck"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/5 rounded-full transition-all"
          >
            <Flame className="w-3.5 h-3.5 text-[#D2FF00]" />
            Experiencias
          </a>
          <a
            href="#categories"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/5 rounded-full transition-all"
          >
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            Categorías
          </a>
          <a
            href="#community"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/5 rounded-full transition-all"
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            Comunidad
          </a>
        </nav>

        {/* Action CTAs: Directo al Dashboard tanto en móvil como en desktop */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/dashboard"
            className="group inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D2FF00] px-3.5 sm:px-4 py-2 text-xs font-black uppercase tracking-wider text-black transition-all hover:bg-[#bbf246] hover:shadow-[0_0_20px_rgba(210,255,0,0.4)] active:scale-95 border-2 border-black"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
            {myListCount > 0 && (
              <span className="hidden sm:inline-block bg-black text-[#D2FF00] px-1.5 py-0.2 rounded-full text-[10px] font-mono">
                {myListCount}
              </span>
            )}
            <ArrowRight className="hidden sm:inline-block h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-zinc-300 hover:text-white md:hidden rounded-xl bg-zinc-900 border border-white/10 cursor-pointer"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0d0f15] px-4 py-4 space-y-2">
          <Link
            href="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#D2FF00] text-black text-xs font-black uppercase tracking-wider"
          >
            <span className="flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Entrar al Dashboard
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#the-life-deck"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-zinc-900/80 text-xs font-bold text-zinc-200 border border-white/5"
          >
            <Flame className="w-4 h-4 text-[#D2FF00]" />
            Experiencias
          </a>
          <a
            href="#categories"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-zinc-900/80 text-xs font-bold text-zinc-200 border border-white/5"
          >
            <Compass className="w-4 h-4 text-purple-400" />
            Categorías
          </a>
          <a
            href="#community"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-zinc-900/80 text-xs font-bold text-zinc-200 border border-white/5"
          >
            <Users className="w-4 h-4 text-emerald-400" />
            Comunidad
          </a>
        </div>
      )}
    </header>
  );
}
