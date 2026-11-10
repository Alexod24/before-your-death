"use client";

import React, { useState } from "react";
import { Check, Plus, Flame, Heart, Zap, Sparkles, TrendingUp, Compass, Share2 } from "lucide-react";
import confetti from "canvas-confetti";
import { BucketItem, LIVE_ACTIVITY_FEED } from "@/data/bucketData";

interface BentoGridProps {
  items: BucketItem[];
  savedItemIds: string[];
  onToggleSave: (item: BucketItem) => void;
}

export function BentoGrid({ items, savedItemIds, onToggleSave }: BentoGridProps) {
  // Local state for interactive completed items in the Dashboard sneak-peek
  const [completedDemoItems, setCompletedDemoItems] = useState<string[]>([
    "demo-1", // Stargazing
    "demo-2", // Learn to cook grandma pasta
  ]);

  const toggleDemoCheck = (id: string) => {
    if (completedDemoItems.includes(id)) {
      setCompletedDemoItems(completedDemoItems.filter((i) => i !== id));
    } else {
      setCompletedDemoItems([...completedDemoItems, id]);
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.7 },
        colors: ["#D2FF00", "#9D4EDD", "#ffffff"],
      });
    }
  };

  const isSaved = (id: string) => savedItemIds.includes(id);

  // Pick specific items from props to ensure iconic placement
  const poolHero = items.find((i) => i.id === "item-1") || items[0];
  const pizzaFamily = items.find((i) => i.id === "item-2") || items[1];
  const skydive = items.find((i) => i.id === "item-3") || items[2];
  const auroraOrGuitar = items.find((i) => i.id === "item-6") || items[3];

  return (
    <section id="the-life-deck" className="relative py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-[#D2FF00] font-mono text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            THE LIFE DECK // PREVIEW
          </div>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
            EXPERIENCIAS QUE <span className="text-[#D2FF00]">VALEN LA VIDA</span>
          </h2>
          <p className="mt-2 text-zinc-400 max-w-xl text-sm sm:text-base">
            No necesitas esperar a los 70 años para recordar lo que valió la pena. Explora y añade a tu mazo de vida con un solo click.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-xs font-mono text-zinc-400 bg-[#12141c] border border-white/10 rounded-2xl px-4 py-2.5 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#D2FF00] animate-pulse"></span>
            <span>MODO INTERACTIVO: AGREGA O TACHA METAS</span>
          </div>
        </div>
      </div>

      {/* The Bento Grid Layout (Inspired by Modern Neo-Brutalist & Street Wear aesthetic) */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5 auto-rows-[minmax(200px,auto)]">
        
        {/* CARD 1: GRANDE (Trending Hype - Pool with Friends & BBQ) */}
        {poolHero && (
          <div className="md:col-span-2 lg:col-span-2 bg-[#12141d] rounded-3xl p-6 sm:p-8 border border-white/10 relative overflow-hidden group hover:border-[#D2FF00]/40 transition-all shadow-xl flex flex-col justify-between">
            {/* Ambient background glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-lime-500/10 via-transparent to-transparent pointer-events-none rounded-tr-3xl" />
            
            {/* Top Row: Tags & Counter */}
            <div className="flex items-start justify-between gap-4 z-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#D2FF00] text-black font-black text-xs uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  {poolHero.tag}
                </span>
                <span className="px-3 py-1 rounded-full bg-zinc-800/80 text-zinc-300 font-mono text-xs border border-white/5">
                  {poolHero.categoryLabel}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-400 bg-black/40 px-3 py-1 rounded-full border border-white/5">
                <span className="text-[#D2FF00] font-bold">+{poolHero.participantsCount.toLocaleString()}</span> lo tienen en lista
              </div>
            </div>

            {/* Center Content */}
            <div className="my-8 z-10">
              <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight uppercase group-hover:text-[#D2FF00] transition-colors">
                &ldquo;{poolHero.title}&rdquo;
              </h3>
              <p className="mt-4 text-zinc-400 text-sm leading-relaxed max-w-lg">
                {poolHero.description}
              </p>
            </div>

            {/* Bottom Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-white/5 z-10">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Frecuencia: Cada verano</span>
              </div>

              <button
                onClick={() => onToggleSave(poolHero)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all active:scale-95 ${
                  isSaved(poolHero.id)
                    ? "bg-zinc-800 text-[#D2FF00] border border-[#D2FF00]/50 shadow-[0_0_15px_rgba(210,255,0,0.2)]"
                    : "bg-[#D2FF00] text-black hover:bg-[#bbf246] shadow-md"
                }`}
              >
                {isSaved(poolHero.id) ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>En tu Lista</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>+ Add to my list</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* CARD 2: MEDIANA (Family & Roots - Friday Night Pizza) */}
        {pizzaFamily && (
          <div className="md:col-span-1 lg:col-span-2 bg-[#141620] rounded-3xl p-6 sm:p-7 border border-white/10 relative overflow-hidden group hover:border-purple-500/50 transition-all shadow-xl flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between z-10">
              <span className="px-3 py-1 rounded-full bg-[#9D4EDD] text-white font-black text-xs uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 fill-current" />
                {pizzaFamily.tag}
              </span>
              <span className="text-xs font-mono text-zinc-400">
                +{pizzaFamily.participantsCount.toLocaleString()} soñadores
              </span>
            </div>

            <div className="my-6 z-10">
              <div className="text-xs font-mono text-purple-400 uppercase tracking-widest mb-1.5">
                // {pizzaFamily.categoryLabel}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight uppercase group-hover:text-purple-300 transition-colors">
                {pizzaFamily.title}
              </h3>
              <p className="mt-3 text-zinc-400 text-xs sm:text-sm leading-relaxed">
                {pizzaFamily.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/5 z-10">
              <span className="text-[11px] font-mono text-zinc-400">Costo: Casi nada | Valor: Infinito</span>
              <button
                onClick={() => onToggleSave(pizzaFamily)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${
                  isSaved(pizzaFamily.id)
                    ? "bg-purple-900/60 text-purple-200 border border-purple-400/40"
                    : "bg-white/10 text-white hover:bg-white/20 border border-white/10"
                }`}
              >
                {isSaved(pizzaFamily.id) ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Agregado</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* CARD 3: COMPACTA (Extreme / Paracaídas) */}
        {skydive && (
          <div className="md:col-span-1 lg:col-span-1 bg-[#151720] rounded-3xl p-6 border border-white/10 relative overflow-hidden group hover:border-coral-500/50 transition-all shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-[#FF5A5F] text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1">
                <Zap className="w-3 h-3 fill-current" />
                {skydive.tag}
              </span>
              <span className="text-[11px] font-mono text-zinc-400">4,000m</span>
            </div>

            <div className="my-5">
              <h4 className="text-lg font-black text-white uppercase leading-snug">
                {skydive.title}
              </h4>
              <p className="mt-2 text-xs text-zinc-400 line-clamp-3">
                {skydive.description}
              </p>
            </div>

            <button
              onClick={() => onToggleSave(skydive)}
              className={`w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                isSaved(skydive.id)
                  ? "bg-red-950/60 text-red-300 border border-red-500/40"
                  : "bg-zinc-800 text-white hover:bg-zinc-700 border border-white/10"
              }`}
            >
              {isSaved(skydive.id) ? (
                <>
                  <Check className="w-3.5 h-3.5 text-red-400" />
                  <span>En tu lista</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Sumar deseo</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* CARD 4: DASHBOARD SNEAK PEEK (Interactive Progress & Checklist) */}
        <div id="life-deck-metrics" className="md:col-span-2 lg:col-span-2 bg-[#0f1118] rounded-3xl p-6 sm:p-7 border-2 border-[#D2FF00]/30 relative overflow-hidden shadow-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#D2FF00] animate-ping" />
              <span className="text-xs font-mono font-bold tracking-widest text-[#D2FF00] uppercase">
                DASHBOARD SNEAK PEEK // LIVE ENGINE
              </span>
            </div>
            <span className="text-xs font-mono bg-white/5 px-2.5 py-1 rounded-full text-zinc-400 border border-white/5">
              BYD_STATS.SYS
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center my-2">
            {/* Minimalist Circular Metric Preview */}
            <div className="bg-[#161822] p-4 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="relative flex items-center justify-center">
                {/* SVG Radial Gauge */}
                <svg className="w-20 h-20 -rotate-90 transform">
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    stroke="#232734"
                    strokeWidth="7"
                    fill="transparent"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    stroke="#D2FF00"
                    strokeWidth="7"
                    fill="transparent"
                    strokeDasharray="201"
                    strokeDashoffset={201 - (201 * (34 + completedDemoItems.length * 2)) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="font-black text-white text-base">
                    {34 + completedDemoItems.length * 2}%
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs font-mono text-zinc-400">Progreso de Vida</div>
                <div className="text-lg font-black text-white">
                  {34 + completedDemoItems.length} / 100
                </div>
                <div className="text-[10px] text-[#D2FF00] font-mono mt-0.5">
                  +3 cumplidos este mes 🔥
                </div>
              </div>
            </div>

            {/* Quick interactive items checklist */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex justify-between">
                <span>Pruébalo ahora:</span>
                <span className="text-zinc-500">Click para tachar</span>
              </div>

              {/* Item demo 1 */}
              <button
                onClick={() => toggleDemoCheck("demo-1")}
                className={`w-full text-left p-2.5 rounded-xl text-xs font-medium flex items-center justify-between border transition-all ${
                  completedDemoItems.includes("demo-1")
                    ? "bg-[#D2FF00]/10 border-[#D2FF00]/40 text-[#D2FF00] line-through"
                    : "bg-[#161822] border-white/5 text-zinc-300 hover:border-white/20"
                }`}
              >
                <span>✨ Ver lluvia de estrellas en el desierto</span>
                <span className="text-sm font-bold ml-2">
                  {completedDemoItems.includes("demo-1") ? "✓" : "○"}
                </span>
              </button>

              {/* Item demo 2 */}
              <button
                onClick={() => toggleDemoCheck("demo-2")}
                className={`w-full text-left p-2.5 rounded-xl text-xs font-medium flex items-center justify-between border transition-all ${
                  completedDemoItems.includes("demo-2")
                    ? "bg-[#D2FF00]/10 border-[#D2FF00]/40 text-[#D2FF00] line-through"
                    : "bg-[#161822] border-white/5 text-zinc-300 hover:border-white/20"
                }`}
              >
                <span>🍕 Comer pizza en Nápoles original</span>
                <span className="text-sm font-bold ml-2">
                  {completedDemoItems.includes("demo-2") ? "✓" : "○"}
                </span>
              </button>

              {/* Item demo 3 */}
              <button
                onClick={() => toggleDemoCheck("demo-3")}
                className={`w-full text-left p-2.5 rounded-xl text-xs font-medium flex items-center justify-between border transition-all ${
                  completedDemoItems.includes("demo-3")
                    ? "bg-[#D2FF00]/10 border-[#D2FF00]/40 text-[#D2FF00] line-through"
                    : "bg-[#161822] border-white/5 text-zinc-300 hover:border-white/20"
                }`}
              >
                <span>🏄‍♂️ Surfear una ola en el Pacífico</span>
                <span className="text-sm font-bold ml-2">
                  {completedDemoItems.includes("demo-3") ? "✓" : "○"}
                </span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span>Sincronización instantánea con tu Dashboard</span>
            <span className="text-[#D2FF00]">BYD CLOUD ENGINE →</span>
          </div>
        </div>

        {/* CARD 5: SOCIAL / FEED EN VIVO (Micro-tarjeta tipo sticker ticker) */}
        <div id="community" className="md:col-span-1 lg:col-span-1 bg-[#12141a] rounded-3xl p-6 border border-white/10 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                COMMUNITY FEED
              </span>
              <span className="text-[10px] font-mono text-zinc-500">REAL-TIME</span>
            </div>

            <div className="space-y-3">
              {LIVE_ACTIVITY_FEED.map((act, index) => (
                <div
                  key={index}
                  className="bg-[#171a23] p-3 rounded-2xl border border-white/5 hover:border-white/15 transition-all text-xs"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <img
                      src={act.avatar}
                      alt={act.user}
                      className="w-5 h-5 rounded-full object-cover ring-1 ring-white/20"
                    />
                    <span className="font-bold text-white text-[11px]">{act.user}</span>
                    <span className="text-[10px] font-mono text-zinc-500 ml-auto">{act.timeAgo}</span>
                  </div>
                  <p className="text-zinc-300 text-[11px] leading-tight font-medium">
                    <span className="text-zinc-400 font-normal">{act.action}: </span>
                    &ldquo;{act.item}&rdquo;
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      act.badge.includes('DONE') ? 'bg-emerald-500/20 text-emerald-400' : 'bg-purple-500/20 text-purple-300'
                    }`}>
                      {act.badge}
                    </span>
                    <span className="text-[10px] text-zinc-500">👏 48 chispas</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-white/5 mt-4 text-center">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
              +14k soñadores conectados
            </span>
          </div>
        </div>

        {/* EXTRA CARD: NORUEGA / AURORAS */}
        {auroraOrGuitar && (
          <div className="md:col-span-3 lg:col-span-2 bg-[#121520] rounded-3xl p-6 sm:p-7 border border-white/10 relative overflow-hidden group hover:border-[#D2FF00]/40 transition-all shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 font-black text-xs uppercase tracking-wider border border-purple-500/30 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                {auroraOrGuitar.tag}
              </span>
              <span className="text-xs font-mono text-zinc-400">
                +{auroraOrGuitar.participantsCount.toLocaleString()} en lista
              </span>
            </div>

            <div className="my-5">
              <h4 className="text-xl sm:text-2xl font-black text-white uppercase group-hover:text-purple-300 transition-colors">
                {auroraOrGuitar.title}
              </h4>
              <p className="mt-2 text-zinc-400 text-xs sm:text-sm">
                {auroraOrGuitar.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/5">
              <span className="text-[11px] font-mono text-emerald-400">✨ Hito de alta memorabilidad</span>
              <button
                onClick={() => onToggleSave(auroraOrGuitar)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  isSaved(auroraOrGuitar.id)
                    ? "bg-[#D2FF00] text-black"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {isSaved(auroraOrGuitar.id) ? "✓ Guardado" : "+ Agregar"}
              </button>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

