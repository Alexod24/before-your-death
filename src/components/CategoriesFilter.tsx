"use client";

import React from "react";
import { Category, CATEGORIES_LIST } from "@/data/bucketData";

interface CategoriesFilterProps {
  selectedCategory: Category;
  onSelectCategory: (cat: Category) => void;
  activeCounts?: Record<string, number>;
}

export function CategoriesFilter({
  selectedCategory,
  onSelectCategory,
  activeCounts,
}: CategoriesFilterProps) {
  return (
    <section id="categories" className="py-12 border-y border-white/5 bg-[#0b0c12]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-mono tracking-widest text-[#D2FF00] uppercase font-bold block mb-1">
              [ EXPLORA POR DIMENSIÓN HUMANA ]
            </span>
            <h3 className="text-xl sm:text-2xl font-black uppercase text-white tracking-tight">
              Categorías Rápidas
            </h3>
          </div>
          <div className="text-xs font-mono text-zinc-500">
            Filtra para descubrir experiencias afines a tu momento actual
          </div>
        </div>

        {/* Scrollable Horizontal Neo-Brutalist Chips */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-3 pt-1 scrollbar-none no-scrollbar">
          {CATEGORIES_LIST.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id as Category)}
                className={`whitespace-nowrap rounded-2xl px-5 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-200 border-2 active:scale-95 cursor-pointer ${
                  isSelected
                    ? "bg-[#D2FF00] text-black border-black shadow-[0_4px_0_0_#000] -translate-y-0.5"
                    : "bg-[#14161f] text-zinc-300 border-white/10 hover:border-white/25 hover:text-white hover:bg-[#1a1d28]"
                }`}
              >
                <span>{cat.label}</span>
                {activeCounts && activeCounts[cat.id] !== undefined && (
                  <span
                    className={`ml-2 px-1.5 py-0.5 text-[10px] rounded-full font-mono ${
                      isSelected ? "bg-black text-white" : "bg-white/10 text-zinc-400"
                    }`}
                  >
                    {activeCounts[cat.id]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

