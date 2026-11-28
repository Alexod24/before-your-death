"use client";

import React from "react";
import { Sparkles, ArrowRight, Compass, ShieldCheck, Flame } from "lucide-react";

interface HeroSectionProps {
  onStartClick: () => void;
  onExploreClick: () => void;
}

export function HeroSection({ onStartClick, onExploreClick }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
      {/* Background Glows & Neo-Brutalist Grid lines */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
      
      {/* Ambient Radial Lights */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#D2FF00]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-48 right-10 w-[350px] h-[350px] bg-[#9D4EDD]/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-64 left-10 w-[300px] h-[300px] bg-[#FF5A5F]/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Kicker Pill Sticker */}
        <div className="inline-flex items-center gap-2 rounded-full bg-[#171a23] px-4 py-1.5 border border-white/15 text-xs font-mono tracking-widest text-[#D2FF00] uppercase shadow-lg mb-8 hover:border-[#D2FF00]/50 transition-colors">
          <span className="flex h-2 w-2 rounded-full bg-[#D2FF00] animate-ping" />
          <span className="font-bold">[ LA VIDA ES CORTA. HAZ QUE CUENTE. ]</span>
          <span className="text-zinc-500">|</span>
          <span className="text-zinc-300">BYD BUCKET LIST</span>
        </div>

        {/* Gigantic Brutalist Headline en Español explicativo */}
        <h1 className="font-black uppercase tracking-tight text-white text-3xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.02] max-w-5xl mx-auto">
          CREA TU LISTA DE <br />
          <span className="relative inline-block mt-2">
            COSAS POR VIVIR
            <span className="mx-2 sm:mx-4 inline-block bg-[#D2FF00] text-black px-3 sm:px-6 py-0.5 rounded-2xl transform -rotate-1 shadow-[0_10px_0_rgba(0,0,0,1)] border-2 border-black">
              ANTES DE MORIR
            </span>
          </span>
          <br />
          <span className="bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
            Y HAZ QUE CADA DÍA IMPORTE.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-8 mx-auto max-w-2xl text-base sm:text-lg md:text-xl text-zinc-400 font-normal leading-relaxed">
          Tu <strong className="text-zinc-200">Bucket List interactiva y social</strong> para documentar, descubrir y tachar experiencias: desde disfrutar una tarde de pizza con tu familia o piscina con amigos, hasta ver auroras boreales o saltar en paracaídas.
        </p>

        {/* CTAs Group */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onStartClick}
            className="w-full sm:w-auto group relative inline-flex items-center justify-center gap-3 rounded-2xl bg-[#D2FF00] px-8 py-4 text-base font-black uppercase tracking-wider text-black transition-all hover:bg-[#bbf246] hover:scale-105 hover:shadow-[0_0_40px_rgba(210,255,0,0.6)] active:scale-95 border-2 border-black"
          >
            <span>Crear Mi Bucket List Gratis</span>
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1.5" />
          </button>

          <button
            onClick={onExploreClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#13161f] px-7 py-4 text-base font-bold text-zinc-200 hover:text-white border border-white/15 hover:border-white/30 hover:bg-[#1a1d28] transition-all"
          >
            <Compass className="h-5 w-5 text-purple-400" />
            <span>Explorar Sueños Populares →</span>
          </button>
        </div>

        {/* Social Proof & Metrics Sticker */}
        <div className="mt-12 inline-flex flex-wrap items-center justify-center gap-4 rounded-3xl bg-[#11131a]/90 px-6 py-3 border border-white/10 shadow-2xl backdrop-blur-md">
          {/* Avatar Stack */}
          <div className="flex -space-x-3 overflow-hidden">
            <img
              className="inline-block h-8 w-8 rounded-full ring-2 ring-black object-cover"
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"
              alt="Usuario 1"
            />
            <img
              className="inline-block h-8 w-8 rounded-full ring-2 ring-black object-cover"
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80"
              alt="Usuario 2"
            />
            <img
              className="inline-block h-8 w-8 rounded-full ring-2 ring-black object-cover"
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80"
              alt="Usuario 3"
            />
            <img
              className="inline-block h-8 w-8 rounded-full ring-2 ring-black object-cover"
              src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=80&auto=format&fit=crop&q=80"
              alt="Usuario 4"
            />
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D2FF00] font-black text-[11px] text-black ring-2 ring-black">
              +12k
            </div>
          </div>

          <div className="text-left text-xs font-mono">
            <span className="text-white font-bold block sm:inline">
              +12,480 sueños cumplidos
            </span>{" "}
            <span className="text-zinc-400">esta semana por la comunidad</span>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[11px] text-zinc-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
            <span className="text-emerald-400 font-bold">● 98.4%</span> satisfacción vital
          </div>
        </div>
      </div>
    </section>
  );
}
