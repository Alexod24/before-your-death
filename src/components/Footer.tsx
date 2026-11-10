"use client";

import React from "react";
import { ArrowUpRight, Flame, Heart, Compass, Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07080b] py-16 px-4 sm:px-6 lg:px-8 text-zinc-400">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Brand identity column */}
        <div className="md:col-span-1 space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D2FF00] text-black font-black text-lg">
              †
            </div>
            <span className="font-black text-white text-base tracking-tight uppercase">
              BEFORE<span className="text-[#D2FF00]">-</span>YOUR<span className="text-[#D2FF00]">-</span>DEATH
            </span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Una plataforma para no olvidar que la vida es corta y los recuerdos son lo único que nos pertenece hasta el final.
          </p>
          <div className="pt-2">
            <span className="inline-block px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-[10px] font-mono text-[#D2FF00]">
              LIVE STATS: 412,980 DESEOS CUMPLIDOS
            </span>
          </div>
        </div>

        {/* Product links */}
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-4">
            Plataforma
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <a href="#the-life-deck" className="hover:text-[#D2FF00] transition-colors">
                The Life Deck (Bento)
              </a>
            </li>
            <li>
              <a href="#categories" className="hover:text-[#D2FF00] transition-colors">
                Explorar Categorías
              </a>
            </li>
            <li>
              <a href="#community" className="hover:text-[#D2FF00] transition-colors">
                Live Community Feed
              </a>
            </li>
            <li>
              <a href="#life-deck-metrics" className="hover:text-[#D2FF00] transition-colors">
                Progreso de Vida (34/100)
              </a>
            </li>
          </ul>
        </div>

        {/* Social & Inspiration */}
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-4">
            Inspiración
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <a href="#" className="hover:text-[#D2FF00] transition-colors">
                Top 100 Cosas Cotidianas
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-[#D2FF00] transition-colors">
                Bucket List con Padres
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-[#D2FF00] transition-colors">
                Hazañas Extremas del Año
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-[#D2FF00] transition-colors">
                Historias Reales de la Comunidad
              </a>
            </li>
          </ul>
        </div>

        {/* Manifesto / Disclaimer */}
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-4">
            Manifiesto
          </h4>
          <p className="text-xs text-zinc-500 leading-relaxed">
            &ldquo;No le temas tanto a la muerte como a una vida que nunca comenzó.&rdquo;
          </p>
          <div className="mt-4 flex items-center gap-3 text-xs text-zinc-400">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400"></span>
            <span>Sistema en línea y operando</span>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
        <div>
          © {new Date().getFullYear()} BEFORE-YOUR-DEATH (BYD). Todos los derechos reservados.
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-zinc-300">Privacidad</a>
          <a href="#" className="hover:text-zinc-300">Términos</a>
          <a href="#" className="hover:text-[#D2FF00]">Dashboard v1.0 →</a>
        </div>
      </div>
    </footer>
  );
}

