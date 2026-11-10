"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { BentoGrid } from "@/components/BentoGrid";
import { CategoriesFilter } from "@/components/CategoriesFilter";
import { CtaDashboard } from "@/components/CtaDashboard";
import { Footer } from "@/components/Footer";
import { Category, BucketItem, INITIAL_FEATURED_ITEMS } from "@/data/bucketData";
import { ArrowUpRight, Check, Sparkles, Trash2, X } from "lucide-react";
import confetti from "canvas-confetti";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<Category>("all");
  const [items, setItems] = useState<BucketItem[]>(INITIAL_FEATURED_ITEMS);
  const [savedItemIds, setSavedItemIds] = useState<string[]>(["item-1"]); // Default 1 saved
  const [dashboardModalOpen, setDashboardModalOpen] = useState(false);
  const [recentAddedGoal, setRecentAddedGoal] = useState<string | null>(null);

  // Filter items by category
  const filteredItems = selectedCategory === "all"
    ? items
    : items.filter((item) => item.category === selectedCategory);

  // Toggle item in user's personal bucket list
  const handleToggleSave = (item: BucketItem) => {
    if (savedItemIds.includes(item.id)) {
      setSavedItemIds(savedItemIds.filter((id) => id !== item.id));
    } else {
      setSavedItemIds([...savedItemIds, item.id]);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ["#D2FF00", "#ffffff"],
      });
    }
  };

  // Called when submitting first goal in CTA or clicking Start List
  const handleOpenDashboard = (firstGoal?: string) => {
    if (firstGoal) {
      setRecentAddedGoal(firstGoal);
      // Also add to item collection dynamically
      const newItem: BucketItem = {
        id: `user-goal-${Date.now()}`,
        title: firstGoal,
        category: "simple",
        categoryLabel: "Mi Deseo Personal",
        tag: "⭐ MY FIRST GOAL",
        tagColor: "volt",
        participantsCount: 1,
        featured: true,
        bentoSize: "medium",
        description: "Meta personalizada creada al ingresar a la plataforma.",
      };
      setItems([newItem, ...items]);
      setSavedItemIds([newItem.id, ...savedItemIds]);
    }
    setDashboardModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-zinc-100 flex flex-col font-sans selection:bg-[#D2FF00] selection:text-black">
      {/* 1. Header Navigation */}
      <Navbar
        onStartClick={() => setDashboardModalOpen(true)}
        myListCount={savedItemIds.length}
      />

      <main className="flex-1">
        {/* 2. High-Impact Hero Banner */}
        <HeroSection
          onStartClick={() => {
            const el = document.getElementById("the-life-deck");
            el?.scrollIntoView({ behavior: "smooth" });
          }}
          onExploreClick={() => {
            const el = document.getElementById("categories");
            el?.scrollIntoView({ behavior: "smooth" });
          }}
        />

        {/* 3. Horizontal Categories Filter */}
        <CategoriesFilter
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          activeCounts={{
            all: items.length,
            simple: items.filter((i) => i.category === "simple").length,
            friends: items.filter((i) => i.category === "friends").length,
            travel: items.filter((i) => i.category === "travel").length,
            skills: items.filter((i) => i.category === "skills").length,
            impact: items.filter((i) => i.category === "impact").length,
          }}
        />

        {/* 4. Bento Grid Interactivo (The Life Deck) */}
        <BentoGrid
          items={filteredItems}
          savedItemIds={savedItemIds}
          onToggleSave={handleToggleSave}
        />

        {/* 5. Call To Action Pre-Dashboard */}
        <CtaDashboard onSaveToDashboard={handleOpenDashboard} />
      </main>

      {/* 6. Footer */}
      <Footer />

      {/* Modal simulador de Entrada al Dashboard */}
      {dashboardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#12151e] p-6 sm:p-8 border-2 border-[#D2FF00]/40 shadow-[0_0_60px_rgba(0,0,0,0.9)] animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setDashboardModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-3 w-3 rounded-full bg-[#D2FF00] animate-ping" />
              <span className="text-xs font-mono text-[#D2FF00] tracking-widest font-bold uppercase">
                BYD // PUERTA AL DASHBOARD
              </span>
            </div>

            <h3 className="text-2xl font-black uppercase text-white tracking-tight">
              ¡Tu Lista de Vida está Lista!
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-zinc-400">
              Has seleccionado <span className="text-[#D2FF00] font-bold">{savedItemIds.length} experiencias</span> para conquistar antes de tu partida.
            </p>

            {recentAddedGoal && (
              <div className="mt-4 p-3.5 rounded-2xl bg-zinc-900 border border-[#D2FF00]/30 text-xs">
                <span className="text-[10px] font-mono text-[#D2FF00] block uppercase font-bold">
                  Tu primera meta ingresada:
                </span>
                <span className="text-white font-medium">&ldquo;{recentAddedGoal}&rdquo;</span>
              </div>
            )}

            <div className="mt-6 space-y-2 max-h-48 overflow-y-auto pr-1">
              <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider block">
                Metas actualmente en tu mazo ({savedItemIds.length}):
              </span>
              {savedItemIds.map((id) => {
                const it = items.find((i) => i.id === id);
                if (!it) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-zinc-300"
                  >
                    <span className="truncate pr-2">{it.title}</span>
                    <button
                      onClick={() => handleToggleSave(it)}
                      className="text-zinc-500 hover:text-red-400 p-1"
                      title="Eliminar de lista"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  alert("¡Redirigiendo a /dashboard! En el paso siguiente implementaremos la arquitectura completa del panel.");
                  setDashboardModalOpen(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D2FF00] py-3.5 px-4 font-black uppercase text-black text-xs sm:text-sm tracking-wider hover:bg-[#bbf246] transition-all border-2 border-black"
              >
                <span>Acceder a Mi Dashboard</span>
                <ArrowUpRight className="w-4 h-4 stroke-[3]" />
              </button>

              <button
                onClick={() => setDashboardModalOpen(false)}
                className="w-full sm:w-auto px-4 py-3 rounded-xl text-xs font-bold text-zinc-400 hover:text-white bg-zinc-800/80 border border-white/10"
              >
                Seguir explorando
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
