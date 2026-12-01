"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { BentoGrid } from "@/components/BentoGrid";
import { CategoriesFilter } from "@/components/CategoriesFilter";
import { CtaDashboard } from "@/components/CtaDashboard";
import { Footer } from "@/components/Footer";
import { Category, BucketItem, INITIAL_FEATURED_ITEMS, UserTask, INITIAL_USER_TASKS } from "@/data/bucketData";
import { ArrowUpRight, Trash2, X } from "lucide-react";
import confetti from "canvas-confetti";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createBucketTaskInDb } from "@/services/bucketService";

const STORAGE_KEY = "byd_tasks_v3_geraldine";

export default function Home() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<Category>("all");
  const [items, setItems] = useState<BucketItem[]>(INITIAL_FEATURED_ITEMS);
  const [savedItemIds, setSavedItemIds] = useState<string[]>(["item-1"]); // Default 1 saved
  const [dashboardModalOpen, setDashboardModalOpen] = useState(false);
  const [recentAddedGoal, setRecentAddedGoal] = useState<string | null>(null);

  // Sync saved items with tasks count if available
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Pre-populate count or IDs
          setSavedItemIds(parsed.map((p: UserTask) => p.id));
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Filter items by category
  const filteredItems = selectedCategory === "all"
    ? items
    : items.filter((item) => item.category === selectedCategory);

  // Toggle item in user's personal bucket list
  const handleToggleSave = (item: BucketItem) => {
    if (savedItemIds.includes(item.id)) {
      setSavedItemIds(savedItemIds.filter((id) => id !== item.id));
    } else {
      const newIds = [...savedItemIds, item.id];
      setSavedItemIds(newIds);

      // Save to Supabase or localStorage so it syncs with /dashboard
      const newTask: UserTask = {
        id: item.id,
        listId: "amor-contra-viento-y-marea",
        title: item.title,
        description: item.description,
        category: item.category,
        categoryLabel: item.categoryLabel,
        completed: false,
        createdAt: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }),
        createdBy: "Alex",
        priority: "medium",
      };

      if (isSupabaseConfigured) {
        createBucketTaskInDb(newTask).catch((err) => console.error(err));
      } else {
        try {
          const existing = localStorage.getItem(STORAGE_KEY);
          let list: UserTask[] = existing ? JSON.parse(existing) : INITIAL_USER_TASKS;
          if (!list.some((t) => t.id === item.id)) {
            list = [newTask, ...list];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
          }
        } catch (err) {
          console.error(err);
        }
      }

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
      const newId = `user-goal-${Date.now()}`;
      const newItem: BucketItem = {
        id: newId,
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
      setSavedItemIds([newId, ...savedItemIds]);

      // Save to Supabase or localStorage
      const newTask: UserTask = {
        id: newId,
        listId: "amor-contra-viento-y-marea",
        title: firstGoal,
        category: "simple",
        categoryLabel: "Mi Deseo Personal",
        completed: false,
        createdAt: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }),
        createdBy: "Alex",
        priority: "high",
      };

      if (isSupabaseConfigured) {
        createBucketTaskInDb(newTask).catch((err) => console.error(err));
      } else {
        try {
          const existing = localStorage.getItem(STORAGE_KEY);
          let list: UserTask[] = existing ? JSON.parse(existing) : INITIAL_USER_TASKS;
          list = [newTask, ...list];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
          console.error(e);
        }
      }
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

      {/* Modal interactivo de Entrada al Dashboard */}
      {dashboardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#12151e] p-6 sm:p-8 border-2 border-[#D2FF00]/40 shadow-[0_0_60px_rgba(0,0,0,0.9)] animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setDashboardModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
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
              Tienes <span className="text-[#D2FF00] font-bold">{savedItemIds.length} experiencias</span> en tu mazo de vida. Ahora puedes gestionarlas directamente desde tu Dashboard.
            </p>

            {recentAddedGoal && (
              <div className="mt-4 p-3.5 rounded-2xl bg-zinc-900 border border-[#D2FF00]/30 text-xs">
                <span className="text-[10px] font-mono text-[#D2FF00] block uppercase font-bold">
                  Tu meta agregada:
                </span>
                <span className="text-white font-medium">&ldquo;{recentAddedGoal}&rdquo;</span>
              </div>
            )}

            <div className="mt-6 space-y-2 max-h-48 overflow-y-auto pr-1">
              <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider block">
                Metas actualmente en tu lista ({savedItemIds.length}):
              </span>
              {savedItemIds.map((id) => {
                const it = items.find((i) => i.id === id);
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-zinc-300"
                  >
                    <span className="truncate pr-2">{it?.title || "Meta personalizada"}</span>
                    <button
                      onClick={() => handleToggleSave(it || { id, title: "", category: "simple", categoryLabel: "", tag: "", tagColor: "volt", participantsCount: 0 })}
                      className="text-zinc-500 hover:text-red-400 p-1 cursor-pointer"
                      title="Eliminar de lista"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/dashboard"
                onClick={() => setDashboardModalOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D2FF00] py-3.5 px-4 font-black uppercase text-black text-xs sm:text-sm tracking-wider hover:bg-[#bbf246] transition-all border-2 border-black shadow-[0_0_20px_rgba(210,255,0,0.4)]"
              >
                <span>Acceder a Mi Dashboard</span>
                <ArrowUpRight className="w-4 h-4 stroke-[3]" />
              </Link>

              <button
                onClick={() => setDashboardModalOpen(false)}
                className="w-full sm:w-auto px-4 py-3 rounded-xl text-xs font-bold text-zinc-400 hover:text-white bg-zinc-800/80 border border-white/10 cursor-pointer"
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
