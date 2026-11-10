"use client";

import React, { useState } from "react";
import { ArrowRight, Sparkles, CheckCircle2, Clock, Zap } from "lucide-react";
import confetti from "canvas-confetti";

interface CtaDashboardProps {
  onSaveToDashboard: (firstGoal: string) => void;
}

export function CtaDashboard({ onSaveToDashboard }: CtaDashboardProps) {
  const [firstWish, setFirstWish] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstWish.trim()) return;

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#D2FF00", "#ffffff", "#9D4EDD"],
    });

    setSavedSuccess(true);
    onSaveToDashboard(firstWish);
  };

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#151722] to-[#0e1017] p-8 sm:p-14 border-2 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] text-center">
        {/* Glow elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-40 bg-[#D2FF00]/15 blur-3xl pointer-events-none rounded-full" />
        <div className="absolute bottom-0 right-0 w-80 h-40 bg-purple-600/15 blur-3xl pointer-events-none rounded-full" />

        {/* Header Kicker */}
        <div className="relative z-10 inline-flex items-center gap-2 rounded-full bg-[#1b1f2b] px-4 py-1.5 border border-white/10 text-xs font-mono text-[#D2FF00] uppercase tracking-wider mb-6">
          <Clock className="w-3.5 h-3.5" />
          <span>MEMENTO MORI // COMIENZA AHORA</span>
        </div>

        {/* Big Impact Title */}
        <h2 className="relative z-10 text-3xl sm:text-5xl lg:text-6xl font-black uppercase text-white tracking-tight leading-tight max-w-3xl mx-auto">
          TU TIEMPO NO ES INFINITO. <br />
          <span className="text-[#D2FF00] drop-shadow-[0_0_20px_rgba(210,255,0,0.3)]">
            TU LISTA SÍ PUEDE SERLO.
          </span>
        </h2>

        <p className="relative z-10 mt-5 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
          Escribe una cosa que no te perdonarías dejar sin hacer. Guárdala y entra inmediatamente a tu Dashboard personalizado.
        </p>

        {/* Interactive First Wish Input Box */}
        <form onSubmit={handleSubmit} className="relative z-10 mt-10 max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row items-stretch gap-3 bg-[#090b10] p-2 rounded-2xl border-2 border-white/15 focus-within:border-[#D2FF00] transition-colors shadow-2xl">
            <input
              type="text"
              value={firstWish}
              onChange={(e) => setFirstWish(e.target.value)}
              placeholder="Ej: Comer ramen en un callejón de Tokio bajo la lluvia..."
              className="w-full bg-transparent px-4 py-3.5 text-sm sm:text-base text-white placeholder-zinc-500 focus:outline-none font-medium"
              required
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#D2FF00] px-6 py-4 text-xs sm:text-sm font-black uppercase tracking-wider text-black transition-all hover:bg-[#bbf246] hover:shadow-[0_0_25px_rgba(210,255,0,0.5)] active:scale-95 border-2 border-black"
            >
              <span>Guardar y Entrar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Prompt inspiration suggestions */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
            <span className="font-mono text-zinc-400">Prueba rápida:</span>
            <button
              type="button"
              onClick={() => setFirstWish("Aprender a surfear en Costa Rica")}
              className="hover:text-[#D2FF00] underline underline-offset-4 decoration-zinc-700"
            >
              &ldquo;Surfear en Costa Rica&rdquo;
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setFirstWish("Escribir y publicar un libro de 100 páginas")}
              className="hover:text-[#D2FF00] underline underline-offset-4 decoration-zinc-700"
            >
              &ldquo;Escribir un libro&rdquo;
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setFirstWish("Llevar a mis padres de vacaciones con todos los gastos pagos")}
              className="hover:text-[#D2FF00] underline underline-offset-4 decoration-zinc-700"
            >
              &ldquo;Vacaciones con mis padres&rdquo;
            </button>
          </div>
        </form>

        {/* Success Feedback state */}
        {savedSuccess && (
          <div className="relative z-10 mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-mono animate-bounce">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>¡Deseo registrado con éxito! Conectando con tu Dashboard...</span>
          </div>
        )}

        {/* Micro guarantees */}
        <div className="relative z-10 mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-white/5 text-xs text-zinc-400 font-mono">
          <div className="flex items-center justify-center gap-2">
            <Zap className="w-4 h-4 text-[#D2FF00]" />
            <span>100% Gratis para siempre</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Privado o colaborativo con amigos</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Exportable a Notion & PDF</span>
          </div>
        </div>
      </div>
    </section>
  );
}

