"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Trash2,
  Calendar,
  Sparkles,
  Trophy,
  ArrowLeft,
  Check,
  X,
  Heart,
  Share2,
  Copy,
  FolderPlus,
  ShieldCheck,
  CheckCircle2,
  ListTodo,
  User,
  Search,
  Flame,
  Pencil
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  Category,
  Priority,
  UserTask,
  BucketList,
  CATEGORIES_LIST,
  DEFAULT_LISTS,
  INITIAL_USER_TASKS
} from "@/data/bucketData";

const STORAGE_TASKS_KEY = "byd_tasks_v3_geraldine";
const STORAGE_LISTS_KEY = "byd_lists_v3_geraldine";
const STORAGE_USER_NAME_KEY = "byd_active_user_name_v3";

function DashboardContent() {
  const searchParams = useSearchParams();

  // Active user name ("Alex", "Geraldine")
  const [currentAuthor, setCurrentAuthor] = useState<string>("Alex");
  const [lists, setLists] = useState<BucketList[]>(DEFAULT_LISTS);
  const [tasks, setTasks] = useState<UserTask[]>(INITIAL_USER_TASKS);
  
  // Selected bucket list ID
  const urlListParam = searchParams.get("list");
  const [activeListId, setActiveListId] = useState<string>("amor-contra-viento-y-marea");

  // Filter & Search states
  const [filterTab, setFilterTab] = useState<"all" | "pending" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [isNewListModalOpen, setIsNewListModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Modal para Editar Tarea
  const [editingTask, setEditingTask] = useState<UserTask | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTargetDate, setEditTargetDate] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("couple");

  // Modal para Confirmar Eliminación
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  // New task form fields
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<Category>("couple");
  const [newTargetDate, setNewTargetDate] = useState("");

  // New list form fields
  const [newListTitle, setNewListTitle] = useState("");
  const [newListEmoji, setNewListEmoji] = useState("❤️");

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedAuthor = localStorage.getItem(STORAGE_USER_NAME_KEY);
      const urlAuthor = searchParams.get("author");
      if (urlAuthor) {
        setCurrentAuthor(urlAuthor);
        localStorage.setItem(STORAGE_USER_NAME_KEY, urlAuthor);
      } else if (storedAuthor) {
        setCurrentAuthor(storedAuthor);
      }

      const storedLists = localStorage.getItem(STORAGE_LISTS_KEY);
      if (storedLists) {
        const parsed = JSON.parse(storedLists);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLists(parsed);
        }
      }

      const storedTasks = localStorage.getItem(STORAGE_TASKS_KEY);
      if (storedTasks) {
        const parsed = JSON.parse(storedTasks);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTasks(parsed);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, [searchParams]);

  // Sync active list from URL
  useEffect(() => {
    if (urlListParam && lists.some((l) => l.id === urlListParam)) {
      setActiveListId(urlListParam);
    }
  }, [urlListParam, lists]);

  const activeList = useMemo(() => {
    return lists.find((l) => l.id === activeListId) || lists[0] || DEFAULT_LISTS[0];
  }, [lists, activeListId]);

  const saveTasks = (updated: UserTask[]) => {
    setTasks(updated);
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const saveLists = (updated: BucketList[]) => {
    setLists(updated);
    try {
      localStorage.setItem(STORAGE_LISTS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const switchAuthor = (name: string) => {
    setCurrentAuthor(name);
    try {
      localStorage.setItem(STORAGE_USER_NAME_KEY, name);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleTask = (id: string) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        const nextCompleted = !t.completed;
        if (nextCompleted) {
          confetti({
            particleCount: 50,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#FF5A5F", "#D2FF00", "#c084fc", "#ffffff"],
          });
        }
        return {
          ...t,
          completed: nextCompleted,
          completedBy: nextCompleted ? currentAuthor : undefined,
          completedAt: nextCompleted
            ? new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short" })
            : undefined,
        };
      }
      return t;
    });
    saveTasks(updated);
  };

  // Abrir modal de edición
  const openEditModal = (task: UserTask) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditTargetDate(task.targetDate || "");
    setEditCategory(task.category);
  };

  // Guardar edición
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    const catObj = CATEGORIES_LIST.find((c) => c.id === editCategory);
    const updated = tasks.map((t) => {
      if (t.id === editingTask.id) {
        return {
          ...t,
          title: editTitle.trim(),
          category: editCategory,
          categoryLabel: catObj ? catObj.label.replace(/^[^\s]+ /, "") : t.categoryLabel,
          targetDate: editTargetDate.trim() || undefined,
        };
      }
      return t;
    });

    saveTasks(updated);
    setEditingTask(null);
  };

  // Confirmar y eliminar tarea
  const confirmDeleteTask = () => {
    if (!deletingTaskId) return;
    const updated = tasks.filter((t) => t.id !== deletingTaskId);
    saveTasks(updated);
    setDeletingTaskId(null);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const catObj = CATEGORIES_LIST.find((c) => c.id === newCategory);
    const newTask: UserTask = {
      id: `task-${Date.now()}`,
      listId: activeList.id,
      title: newTitle.trim(),
      category: newCategory,
      categoryLabel: catObj ? catObj.label.replace(/^[^\s]+ /, "") : "General",
      completed: false,
      createdAt: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short" }),
      createdBy: currentAuthor,
      targetDate: newTargetDate.trim() || undefined,
      priority: "medium",
    };

    saveTasks([newTask, ...tasks]);
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#FF5A5F", "#D2FF00"],
    });

    setNewTitle("");
    setNewTargetDate("");
    setIsNewTaskModalOpen(false);
  };

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;

    const slug = newListTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newList: BucketList = {
      id: `${slug}-${Date.now()}`,
      title: newListTitle.trim(),
      description: "Lista de sueños compartidos.",
      coverEmoji: newListEmoji || "❤️",
      themeColor: "coral",
      isShared: true,
      createdAt: new Date().toLocaleDateString("es-ES", { month: "short", year: "numeric" }),
      authorNames: [currentAuthor, "Geraldine"],
    };

    const updated = [newList, ...lists];
    saveLists(updated);
    setActiveListId(newList.id);

    setNewListTitle("");
    setIsNewListModalOpen(false);
  };

  // Filter tasks for active list
  const currentListTasks = useMemo(() => {
    return tasks.filter((t) => (t.listId || "amor-contra-viento-y-marea") === activeList.id);
  }, [tasks, activeList.id]);

  const totalCount = currentListTasks.length;
  const completedCount = currentListTasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const displayedTasks = useMemo(() => {
    return currentListTasks.filter((t) => {
      if (filterTab === "completed" && !t.completed) return false;
      if (filterTab === "pending" && t.completed) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return t.title.toLowerCase().includes(q) || t.createdBy?.toLowerCase().includes(q);
      }
      return true;
    });
  }, [currentListTasks, filterTab, searchQuery]);

  // Share URL creation especificando el autor como Geraldine
  const shareableUrl = typeof window !== "undefined"
    ? `${window.location.origin}/dashboard?list=${activeList.id}&author=Geraldine`
    : "";

  const handleCopyLink = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(shareableUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-zinc-100 flex flex-col font-sans selection:bg-[#D2FF00] selection:text-black">
      
      {/* 1. Header Minimalista */}
      <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-[#090a0f]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          
          {/* Logo & Volver */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline font-mono">Inicio</span>
            </Link>

            <span className="text-zinc-600 hidden sm:inline">/</span>

            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm sm:text-base tracking-tight truncate max-w-[180px] sm:max-w-none">
                {activeList.coverEmoji} {activeList.title}
              </span>
            </div>
          </div>

          {/* Selector de Usuario & Acciones */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Switcher Alex / Geraldine */}
            <div className="flex items-center bg-[#151722] p-0.5 rounded-xl border border-white/10 text-xs">
              <button
                onClick={() => switchAuthor("Alex")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  currentAuthor === "Alex"
                    ? "bg-[#D2FF00] text-black font-bold shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Alex
              </button>
              <button
                onClick={() => switchAuthor("Geraldine")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
                  currentAuthor === "Geraldine"
                    ? "bg-[#FF5A5F] text-white font-bold shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Heart className="w-3 h-3 fill-current" />
                <span>Geraldine</span>
              </button>
            </div>

            {/* Compartir */}
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-semibold transition-all cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#FF5A5F]" />
              <span className="hidden sm:inline">Invitar a Geraldine</span>
            </button>

            {/* Agregar Meta */}
            <button
              onClick={() => setIsNewTaskModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D2FF00] px-3.5 py-1.5 text-xs font-black uppercase text-black hover:bg-[#bbf246] transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Añadir</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Contenedor Principal Centrado */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">

        {/* Barra de Listas */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
          <div className="flex items-center gap-2">
            {lists.map((l) => {
              const isSelected = l.id === activeList.id;
              const count = tasks.filter((t) => (t.listId || "amor-contra-viento-y-marea") === l.id).length;
              return (
                <button
                  key={l.id}
                  onClick={() => setActiveListId(l.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? "bg-white text-black font-bold shadow-sm"
                      : "bg-[#151722] text-zinc-400 hover:text-white border border-white/5"
                  }`}
                >
                  <span>{l.coverEmoji}</span>
                  <span>{l.title}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? "bg-black/15 text-black" : "bg-white/5 text-zinc-500"
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setIsNewListModalOpen(true)}
            className="text-xs text-[#D2FF00] hover:underline whitespace-nowrap font-medium cursor-pointer pl-2"
          >
            + Nueva lista
          </button>
        </div>

        {/* Tarjeta de Progreso Simple */}
        <div className="rounded-2xl bg-gradient-to-r from-[#171320] via-[#141622] to-[#12141d] p-5 border border-red-500/20 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-red-400 font-mono uppercase mb-1">
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>Alex & Geraldine</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <span>{activeList.coverEmoji}</span>
                <span>{activeList.title}</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {completedCount} de {totalCount} cosas realizadas juntos
              </p>
            </div>

            <div className="text-right">
              <span className="text-2xl font-black text-[#D2FF00]">{progressPercent}%</span>
              <span className="text-[10px] font-mono text-zinc-500 block uppercase">Juntos</span>
            </div>
          </div>

          {/* Barra de progreso */}
          <div className="h-2 w-full bg-[#1c1f2e] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FF5A5F] via-[#D2FF00] to-emerald-400 transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Input Rápido para Añadir Cosas */}
        <form onSubmit={handleCreateTask} className="flex items-center gap-2 bg-[#13151f] p-1.5 rounded-2xl border border-white/10 focus-within:border-[#D2FF00] transition-colors">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={`¿Qué quieres hacer con ${currentAuthor === "Alex" ? "Geraldine" : "Alex"}? (Ej: Ir al cine, comer ramen...)`}
            className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D2FF00] text-black font-black text-xs uppercase tracking-wider hover:bg-[#bbf246] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Agregar</span>
          </button>
        </form>

        {/* Pestañas de Filtro Rápidas */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1 bg-[#13151f] p-1 rounded-xl border border-white/5">
            <button
              onClick={() => setFilterTab("all")}
              className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                filterTab === "all" ? "bg-white/10 text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              Todas ({totalCount})
            </button>
            <button
              onClick={() => setFilterTab("pending")}
              className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                filterTab === "pending" ? "bg-white/10 text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              Por hacer ({pendingCount})
            </button>
            <button
              onClick={() => setFilterTab("completed")}
              className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                filterTab === "completed" ? "bg-white/10 text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              Cumplidas ({completedCount})
            </button>
          </div>

          {/* Buscador mini */}
          <div className="relative w-36 sm:w-48">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar..."
              className="w-full bg-[#13151f] border border-white/5 rounded-xl pl-8 pr-2 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/20"
            />
          </div>
        </div>

        {/* Lista de Metas (Checklist Limpio con Editar y Borrar) */}
        <div className="space-y-2">
          {displayedTasks.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs">
              No hay planes para mostrar aquí. ¡Agrega uno arriba!
            </div>
          ) : (
            displayedTasks.map((task) => (
              <div
                key={task.id}
                className={`group flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-all ${
                  task.completed
                    ? "bg-[#0c0d14] border-white/5 opacity-60"
                    : "bg-[#13151f] border-white/5 hover:border-white/15"
                }`}
              >
                {/* Botón de Check y Título */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => handleToggleTask(task.id)}
                    className={`flex-shrink-0 w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                      task.completed
                        ? "bg-[#D2FF00] border-[#D2FF00] text-black"
                        : "border-zinc-600 hover:border-[#D2FF00]"
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 stroke-[3] ${task.completed ? "opacity-100" : "opacity-0"}`} />
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className={`text-xs sm:text-sm font-medium truncate ${
                      task.completed ? "line-through text-zinc-500" : "text-zinc-200"
                    }`}>
                      {task.title}
                    </p>
                    
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-zinc-500 font-mono">
                      {task.createdBy && (
                        <span className={`px-1.5 py-0.2 rounded ${
                          task.createdBy === "Geraldine" ? "bg-red-500/20 text-red-300" : "bg-lime-500/20 text-lime-300"
                        }`}>
                          Por {task.createdBy}
                        </span>
                      )}
                      {task.completed && task.completedAt && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-400">Hecho {task.completedAt}</span>
                        </>
                      )}
                      {task.targetDate && !task.completed && (
                        <>
                          <span>•</span>
                          <span className="text-amber-400">{task.targetDate}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Acciones: Editar y Borrar */}
                <div className="flex items-center gap-1 sm:opacity-40 group-hover:opacity-100 transition-opacity">
                  {/* Botón Editar */}
                  <button
                    onClick={() => openEditModal(task)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="Editar meta"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  {/* Botón Borrar */}
                  <button
                    onClick={() => setDeletingTaskId(task.id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    title="Eliminar meta"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </main>

      {/* MODAL 1: EDITAR TAREA */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-2xl bg-[#141622] p-5 sm:p-6 border border-white/15 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setEditingTask(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono text-[#D2FF00] uppercase mb-1">
              <Pencil className="w-3.5 h-3.5" />
              <span>Editar Meta</span>
            </div>

            <h3 className="text-base font-bold text-white mb-4">
              Modificar deseo
            </h3>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                  Título de la Meta *
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                  Categoría
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as Category)}
                  className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-[#D2FF00]"
                >
                  <option value="couple">❤️ Citas & Intimidad</option>
                  <option value="simple">🍜 Comida & Salidas</option>
                  <option value="travel">✈️ Escapadas & Viajes</option>
                  <option value="skills">🎬 Cine & Planes Caseros</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                  Fecha o momento estimado (Opcional)
                </label>
                <input
                  type="text"
                  value={editTargetDate}
                  onChange={(e) => setEditTargetDate(e.target.value)}
                  placeholder="Ej: Este fin de semana..."
                  className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#D2FF00] text-black font-bold text-xs uppercase hover:bg-[#bbf246] transition-all cursor-pointer"
                >
                  Guardar Cambios
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="px-3 py-2 rounded-xl text-xs text-zinc-400 hover:text-white bg-zinc-800 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CONFIRMAR BORRADO */}
      {deletingTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-xs rounded-2xl bg-[#141622] p-5 border border-red-500/30 shadow-2xl text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-center mb-3 text-red-400">
              <Trash2 className="w-8 h-8" />
            </div>

            <h3 className="text-sm font-bold text-white mb-1">
              ¿Eliminar esta meta?
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Se retirará de la lista. Esta acción no se puede deshacer.
            </p>

            <div className="flex gap-2">
              <button
                onClick={confirmDeleteTask}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase transition-colors cursor-pointer"
              >
                Sí, Eliminar
              </button>
              <button
                onClick={() => setDeletingTaskId(null)}
                className="flex-1 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: COMPARTIR CON GERALDINE */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-[#141622] p-5 sm:p-6 border border-red-500/30 shadow-2xl">
            <button
              onClick={() => setIsShareModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-[#FF5A5F] text-xs font-bold uppercase mb-1">
              <Heart className="w-4 h-4 fill-current" />
              <span>Invitar a Geraldine</span>
            </div>

            <h3 className="text-lg font-black text-white">
              Pásale el link a Geraldine
            </h3>
            
            <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
              Copia este enlace y mándaselo por WhatsApp. Al abrirlo, ella entrará directamente identificada como <strong>Geraldine</strong> y podrá ver los planes, editarlos, agregar cosas nuevas y tachar las que ya hayan hecho.
            </p>

            <div className="mt-4 p-2.5 rounded-xl bg-[#090a0f] border border-white/10 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareableUrl}
                className="w-full bg-transparent text-xs text-zinc-300 font-mono focus:outline-none select-all"
              />
              <button
                onClick={handleCopyLink}
                className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-[#D2FF00] text-black font-bold text-xs uppercase hover:bg-[#bbf246] transition-all cursor-pointer"
              >
                {copySuccess ? "¡Copiado!" : "Copiar"}
              </button>
            </div>

            {copySuccess && (
              <p className="mt-2 text-xs text-emerald-400 text-center font-mono">
                ✓ ¡Enlace copiado! Pégaselo a Geraldine por WhatsApp.
              </p>
            )}

            <button
              onClick={() => setIsShareModalOpen(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-zinc-800 text-xs font-bold text-white hover:bg-zinc-700 transition-colors cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* MODAL 4: CREAR NUEVA LISTA */}
      {isNewListModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-2xl bg-[#141622] p-5 sm:p-6 border border-white/10 shadow-2xl">
            <button
              onClick={() => setIsNewListModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-white mb-3">
              Crear nueva lista
            </h3>

            <form onSubmit={handleCreateList} className="space-y-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Nombre de la lista</label>
                <input
                  type="text"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  placeholder="Ej: Citas de fin de semana..."
                  className="w-full bg-[#090a0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Emoji</label>
                <input
                  type="text"
                  value={newListEmoji}
                  onChange={(e) => setNewListEmoji(e.target.value)}
                  placeholder="❤️, 💋, ✈️, 🍜..."
                  className="w-full bg-[#090a0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#D2FF00] text-black font-bold text-xs uppercase hover:bg-[#bbf246] transition-all cursor-pointer"
                >
                  Crear Lista
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewListModalOpen(false)}
                  className="px-3 py-2 rounded-xl text-xs text-zinc-400 hover:text-white bg-zinc-800 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: DETALLADO PARA AÑADIR */}
      {isNewTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-2xl bg-[#141622] p-5 sm:p-6 border border-white/10 shadow-2xl">
            <button
              onClick={() => setIsNewTaskModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-white mb-3">
              Añadir a &ldquo;{activeList.title}&rdquo;
            </h3>

            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">¿Qué quieren hacer?</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej: Ir al cine o comer ramen..."
                  className="w-full bg-[#090a0f] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Fecha o momento tentativo (Opcional)</label>
                <input
                  type="text"
                  value={newTargetDate}
                  onChange={(e) => setNewTargetDate(e.target.value)}
                  placeholder="Ej: Este viernes o Fin de semana"
                  className="w-full bg-[#090a0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#D2FF00] text-black font-bold text-xs uppercase hover:bg-[#bbf246] transition-all cursor-pointer"
                >
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewTaskModalOpen(false)}
                  className="px-3 py-2 rounded-xl text-xs text-zinc-400 hover:text-white bg-zinc-800 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#090a0f] flex items-center justify-center text-zinc-400 font-mono text-xs">
        Cargando planes con Geraldine...
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
