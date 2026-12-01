"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Check,
  X,
  Heart,
  Search,
  Pencil,
  Wifi,
  WifiOff,
  Loader2,
  Link2,
  LogOut,
  KeyRound,
  Users,
  Copy,
  ChevronDown
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Category,
  UserTask,
  BucketList,
  BucketUser,
  CATEGORIES_LIST,
  DEFAULT_LISTS,
  DEFAULT_USERS,
  INITIAL_USER_TASKS
} from "@/data/bucketData";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  createBucketListInDb,
  createBucketTaskInDb,
  deleteBucketListInDb,
  deleteBucketTaskInDb,
  fetchBucketTasksForLists,
  fetchUserBucketLists,
  joinListByShareCodeInDb,
  linkUserToListInDb,
  mapRowToList,
  mapRowToTask,
  updateBucketTaskInDb,
  updateUserCredentialsInDb
} from "@/services/bucketService";
import { AuthGate } from "@/components/AuthGate";

const STORAGE_TASKS_KEY = "byd_tasks_v4";
const STORAGE_LISTS_KEY = "byd_lists_v4";
const STORAGE_LOCAL_USERS_KEY = "byd_local_users_v4";
const STORAGE_SESSION_KEY = "byd_session_user_v4";

function DashboardContent() {
  const searchParams = useSearchParams();
  const joinCodeParam = searchParams.get("join");
  const urlListParam = searchParams.get("list");

  // Sesión de usuario
  const [currentUser, setCurrentUser] = useState<BucketUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [localUsers, setLocalUsers] = useState<BucketUser[]>(DEFAULT_USERS);

  // Datos de listas y tareas
  const [lists, setLists] = useState<BucketList[]>([]);
  const [tasks, setTasks] = useState<UserTask[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<"live" | "local" | "connecting">(
    isSupabaseConfigured ? "connecting" : "local"
  );

  // Lista activa
  const [activeListId, setActiveListId] = useState<string>("");

  // Filtros y búsqueda
  const [filterTab, setFilterTab] = useState<"all" | "pending" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCompletedSection, setShowCompletedSection] = useState(true);

  // Modales
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [isNewListModalOpen, setIsNewListModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  // Vincular usuario / Unirse por código
  const [targetUsername, setTargetUsername] = useState("");
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [linkFeedback, setLinkFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [linkLoading, setLinkLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Editar cuenta / contraseña
  const [accountDisplayName, setAccountDisplayName] = useState("");
  const [accountNewPassword, setAccountNewPassword] = useState("");
  const [accountFeedback, setAccountFeedback] = useState<string | null>(null);

  // Editar tarea
  const [editingTask, setEditingTask] = useState<UserTask | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTargetDate, setEditTargetDate] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("couple");

  // Confirmar eliminación
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [deletingListId, setDeletingListId] = useState<string | null>(null);

  // Nueva tarea
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<Category>("couple");
  const [newTargetDate, setNewTargetDate] = useState("");

  // Nueva lista
  const [newListTitle, setNewListTitle] = useState("");
  const [newListEmoji, setNewListEmoji] = useState("❤️");

  // 1. Restaurar sesión y usuarios locales al cargar
  useEffect(() => {
    try {
      const storedLocalUsers = localStorage.getItem(STORAGE_LOCAL_USERS_KEY);
      if (storedLocalUsers) {
        const parsed = JSON.parse(storedLocalUsers);
        if (Array.isArray(parsed) && parsed.length > 0) setLocalUsers(parsed);
      }

      const storedSession = localStorage.getItem(STORAGE_SESSION_KEY);
      if (storedSession) {
        const parsedUser = JSON.parse(storedSession) as BucketUser;
        if (parsedUser?.username) {
          setCurrentUser(parsedUser);
          setAccountDisplayName(parsedUser.displayName);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  // 2. Cargar listas del usuario autenticado + Realtime
  useEffect(() => {
    if (!currentUser) return;

    const username = currentUser.username.toLowerCase();

    if (!isSupabaseConfigured || !supabase) {
      // Fallback localStorage filtrado por usuario
      try {
        const storedLists = localStorage.getItem(STORAGE_LISTS_KEY);
        const allLists: BucketList[] = storedLists ? JSON.parse(storedLists) : DEFAULT_LISTS;
        const userLists = allLists.filter(
          (l) => !l.memberUsernames || l.memberUsernames.includes(username)
        );
        setLists(userLists);
        if (userLists.length > 0) {
          const preferred =
            urlListParam && userLists.some((l) => l.id === urlListParam)
              ? urlListParam
              : userLists[0].id;
          setActiveListId(preferred);
        }

        const storedTasks = localStorage.getItem(STORAGE_TASKS_KEY);
        const allTasks: UserTask[] = storedTasks ? JSON.parse(storedTasks) : INITIAL_USER_TASKS;
        setTasks(allTasks);
      } catch (e) {
        console.error(e);
      }
      setRealtimeStatus("local");
      return;
    }

    let isMounted = true;

    async function loadUserWorkspace() {
      setIsLoading(true);
      setSyncError(null);
      try {
        // Si vino ?join=CODIGO en el link, unirlo automáticamente primero
        if (joinCodeParam) {
          try {
            await joinListByShareCodeInDb(joinCodeParam, username);
          } catch (joinErr) {
            console.warn("No se pudo unir automáticamente con código:", joinErr);
          }
        }

        const userLists = await fetchUserBucketLists(username);
        if (!isMounted) return;

        setLists(userLists);
        const listIds = userLists.map((l) => l.id);

        if (userLists.length > 0) {
          const preferred =
            urlListParam && userLists.some((l) => l.id === urlListParam)
              ? urlListParam
              : userLists.some((l) => l.id === "amor-contra-viento-y-marea")
                ? "amor-contra-viento-y-marea"
                : userLists[0].id;
          setActiveListId((prev) =>
            prev && userLists.some((l) => l.id === prev) ? prev : preferred
          );
        }

        const userTasks = await fetchBucketTasksForLists(listIds);
        if (!isMounted) return;
        setTasks(userTasks);
        setRealtimeStatus("live");
      } catch (err) {
        console.error("Error cargando workspace:", err);
        if (!isMounted) return;
        setSyncError(
          "Error al leer Supabase. Asegúrate de haber ejecutado el nuevo supabase/schema.sql en el SQL Editor."
        );
        setRealtimeStatus("local");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadUserWorkspace();

    const channel = supabase
      .channel(`byd-user-${username}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bucket_tasks" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const incoming = mapRowToTask(payload.new as never);
            setTasks((prev) =>
              prev.some((t) => t.id === incoming.id) ? prev : [incoming, ...prev]
            );
          } else if (payload.eventType === "UPDATE") {
            const incoming = mapRowToTask(payload.new as never);
            setTasks((prev) =>
              prev.map((t) => (t.id === incoming.id ? incoming : t))
            );
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id?: string })?.id;
            if (deletedId) setTasks((prev) => prev.filter((t) => t.id !== deletedId));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bucket_lists" },
        (payload) => {
          if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
            const incoming = mapRowToList(payload.new as never);
            if (incoming.memberUsernames?.includes(username)) {
              setLists((prev) => {
                const exists = prev.some((l) => l.id === incoming.id);
                return exists
                  ? prev.map((l) => (l.id === incoming.id ? incoming : l))
                  : [...prev, incoming];
              });
            }
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setRealtimeStatus("live");
      });

    return () => {
      isMounted = false;
      supabase?.removeChannel(channel);
    };
  }, [currentUser, joinCodeParam, urlListParam]);

  const handleAuthenticated = (user: BucketUser) => {
    setCurrentUser(user);
    setAccountDisplayName(user.displayName);
    try {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLists([]);
    setTasks([]);
    setActiveListId("");
    try {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRegisterLocalUser = (user: BucketUser) => {
    const updatedUsers = [...localUsers, user];
    setLocalUsers(updatedUsers);
    const personalList: BucketList = {
      id: `mi-lista-${user.username}-${Date.now()}`,
      title: `Mi Bucket Personal (${user.displayName})`,
      description: `Metas personales de ${user.displayName}.`,
      isShared: false,
      coverEmoji: user.avatarEmoji,
      themeColor: "volt",
      createdAt: "Hoy",
      authorNames: [user.displayName],
      ownerUsername: user.username,
      memberUsernames: [user.username],
      shareCode: `${user.username.slice(0, 4).toUpperCase()}-100`,
    };
    try {
      localStorage.setItem(STORAGE_LOCAL_USERS_KEY, JSON.stringify(updatedUsers));
      const storedLists = localStorage.getItem(STORAGE_LISTS_KEY);
      const allLists: BucketList[] = storedLists ? JSON.parse(storedLists) : DEFAULT_LISTS;
      localStorage.setItem(STORAGE_LISTS_KEY, JSON.stringify([...allLists, personalList]));
    } catch (e) {
      console.error(e);
    }
  };

  const activeList = useMemo(() => {
    return lists.find((l) => l.id === activeListId) || lists[0] || null;
  }, [lists, activeListId]);

  const persistLocalTasks = (updated: UserTask[]) => {
    setTasks(updated);
    if (!isSupabaseConfigured) {
      try {
        localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
    }
  };

  const persistLocalLists = (updatedUserLists: BucketList[]) => {
    setLists(updatedUserLists);
    if (!isSupabaseConfigured) {
      try {
        const stored = localStorage.getItem(STORAGE_LISTS_KEY);
        const existingAll: BucketList[] = stored ? JSON.parse(stored) : DEFAULT_LISTS;
        const mapById = new Map<string, BucketList>();
        existingAll.forEach((l) => mapById.set(l.id, l));
        updatedUserLists.forEach((l) => mapById.set(l.id, l));
        localStorage.setItem(STORAGE_LISTS_KEY, JSON.stringify(Array.from(mapById.values())));
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleToggleTask = async (id: string) => {
    if (!currentUser) return;
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const nextCompleted = !target.completed;
    const completedBy = nextCompleted ? currentUser.displayName : undefined;
    const completedAt = nextCompleted
      ? new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short" })
      : undefined;

    if (nextCompleted) {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#FF5A5F", "#D2FF00", "#c084fc", "#ffffff"],
      });
    }

    const updated = tasks.map((t) =>
      t.id === id ? { ...t, completed: nextCompleted, completedBy, completedAt } : t
    );
    persistLocalTasks(updated);

    if (isSupabaseConfigured) {
      try {
        await updateBucketTaskInDb(id, { completed: nextCompleted, completedBy, completedAt });
      } catch (err) {
        console.error(err);
        setSyncError("No se pudo guardar el cambio en Supabase.");
      }
    }
  };

  const openEditModal = (task: UserTask) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditTargetDate(task.targetDate || "");
    setEditCategory(task.category);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    const catObj = CATEGORIES_LIST.find((c) => c.id === editCategory);
    const nextCategoryLabel = catObj
      ? catObj.label.replace(/^[^\s]+ /, "")
      : editingTask.categoryLabel;
    const nextTitle = editTitle.trim();
    const nextTargetDate = editTargetDate.trim() || undefined;

    const updated = tasks.map((t) =>
      t.id === editingTask.id
        ? {
          ...t,
          title: nextTitle,
          category: editCategory,
          categoryLabel: nextCategoryLabel,
          targetDate: nextTargetDate,
        }
        : t
    );

    const taskId = editingTask.id;
    persistLocalTasks(updated);
    setEditingTask(null);

    if (isSupabaseConfigured) {
      try {
        await updateBucketTaskInDb(taskId, {
          title: nextTitle,
          category: editCategory,
          categoryLabel: nextCategoryLabel,
          targetDate: nextTargetDate,
        });
      } catch (err) {
        console.error(err);
        setSyncError("No se pudo guardar la edición en Supabase.");
      }
    }
  };

  const confirmDeleteTask = async () => {
    if (!deletingTaskId) return;
    const targetId = deletingTaskId;
    const updated = tasks.filter((t) => t.id !== targetId);
    persistLocalTasks(updated);
    setDeletingTaskId(null);

    if (isSupabaseConfigured) {
      try {
        await deleteBucketTaskInDb(targetId);
      } catch (err) {
        console.error(err);
        setSyncError("No se pudo eliminar en Supabase.");
      }
    }
  };

  const confirmDeleteList = async () => {
    if (!deletingListId) return;
    const targetId = deletingListId;
    const remainingLists = lists.filter((l) => l.id !== targetId);
    persistLocalLists(remainingLists);
    persistLocalTasks(tasks.filter((t) => t.listId !== targetId));
    setDeletingListId(null);
    if (activeListId === targetId && remainingLists.length > 0) {
      setActiveListId(remainingLists[0].id);
    }

    if (isSupabaseConfigured) {
      try {
        await deleteBucketListInDb(targetId);
      } catch (err) {
        console.error(err);
        setSyncError("No se pudo eliminar la lista en Supabase.");
      }
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !currentUser || !activeList) return;

    const catObj = CATEGORIES_LIST.find((c) => c.id === newCategory);
    const newTask: UserTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      listId: activeList.id,
      title: newTitle.trim(),
      category: newCategory,
      categoryLabel: catObj ? catObj.label.replace(/^[^\s]+ /, "") : "General",
      completed: false,
      createdAt: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short" }),
      createdBy: currentUser.displayName,
      targetDate: newTargetDate.trim() || undefined,
      priority: "medium",
    };

    persistLocalTasks([newTask, ...tasks]);
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#FF5A5F", "#D2FF00"],
    });

    setNewTitle("");
    setNewTargetDate("");
    setIsNewTaskModalOpen(false);

    if (isSupabaseConfigured) {
      try {
        await createBucketTaskInDb(newTask);
      } catch (err) {
        console.error(err);
        setSyncError("No se pudo guardar la nueva meta en Supabase.");
      }
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim() || !currentUser) return;

    const slug = newListTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const shareCode = `BYD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newList: BucketList = {
      id: `${slug}-${Date.now()}`,
      title: newListTitle.trim(),
      description: `Lista creada por ${currentUser.displayName}.`,
      coverEmoji: newListEmoji || "❤️",
      themeColor: "coral",
      isShared: false,
      createdAt: new Date().toLocaleDateString("es-ES", { month: "short", year: "numeric" }),
      authorNames: [currentUser.displayName],
      ownerUsername: currentUser.username,
      memberUsernames: [currentUser.username],
      shareCode,
    };

    persistLocalLists([...lists, newList]);
    setActiveListId(newList.id);
    setNewListTitle("");
    setIsNewListModalOpen(false);

    if (isSupabaseConfigured) {
      try {
        await createBucketListInDb(newList);
      } catch (err) {
        console.error(err);
        setSyncError("No se pudo guardar la nueva lista en Supabase.");
      }
    }
  };

  // Vincular a otro usuario (ej. Alex vincula a Geraldine en una lista)
  const handleLinkUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeList || !targetUsername.trim()) return;
    setLinkLoading(true);
    setLinkFeedback(null);

    try {
      if (isSupabaseConfigured) {
        const updatedList = await linkUserToListInDb(activeList.id, targetUsername);
        setLists((prev) => prev.map((l) => (l.id === updatedList.id ? updatedList : l)));
        setTargetUsername("");
        setLinkFeedback({
          type: "ok",
          msg: `✓ ¡Listo! ${updatedList.authorNames.join(" y ")} ahora comparten "${updatedList.title}".`,
        });
      } else {
        const cleanTarget = targetUsername.trim().toLowerCase();
        const found = localUsers.find((u) => u.username === cleanTarget);
        if (!found) throw new Error(`No existe el usuario "${cleanTarget}".`);
        const currentMembers = activeList.memberUsernames || [];
        if (currentMembers.includes(cleanTarget)) {
          throw new Error(`${found.displayName} ya está en esta lista.`);
        }
        const updatedList: BucketList = {
          ...activeList,
          isShared: true,
          memberUsernames: [...currentMembers, cleanTarget],
          authorNames: Array.from(new Set([...activeList.authorNames, found.displayName])),
        };
        persistLocalLists(lists.map((l) => (l.id === updatedList.id ? updatedList : l)));
        setTargetUsername("");
        setLinkFeedback({
          type: "ok",
          msg: `✓ ¡Vinculado localmente con ${found.displayName}!`,
        });
      }
    } catch (err) {
      setLinkFeedback({
        type: "err",
        msg: err instanceof Error ? err.message : "No se pudo vincular el usuario.",
      });
    } finally {
      setLinkLoading(false);
    }
  };

  // Unirse a la lista de otra persona por código
  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !joinCodeInput.trim()) return;
    setLinkLoading(true);
    setLinkFeedback(null);

    try {
      if (isSupabaseConfigured) {
        const joined = await joinListByShareCodeInDb(joinCodeInput, currentUser.username);
        setLists((prev) =>
          prev.some((l) => l.id === joined.id)
            ? prev.map((l) => (l.id === joined.id ? joined : l))
            : [...prev, joined]
        );
        setActiveListId(joined.id);
        const listTasks = await fetchBucketTasksForLists([joined.id]);
        setTasks((prev) => {
          const others = prev.filter((t) => t.listId !== joined.id);
          return [...listTasks, ...others];
        });
        setJoinCodeInput("");
        setLinkFeedback({
          type: "ok",
          msg: `✓ ¡Te uniste a "${joined.title}"!`,
        });
      } else {
        throw new Error("Unirse por código requiere Supabase configurado.");
      }
    } catch (err) {
      setLinkFeedback({
        type: "err",
        msg: err instanceof Error ? err.message : "Código inválido.",
      });
    } finally {
      setLinkLoading(false);
    }
  };

  // Actualizar nombre o contraseña del usuario
  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setAccountFeedback(null);

    try {
      if (isSupabaseConfigured) {
        const updatedUser = await updateUserCredentialsInDb(currentUser.username, {
          displayName: accountDisplayName,
          newPassword: accountNewPassword || undefined,
        });
        handleAuthenticated(updatedUser);
      } else {
        const updatedUsers = localUsers.map((u) =>
          u.username === currentUser.username
            ? {
              ...u,
              displayName: accountDisplayName.trim() || u.displayName,
              password: accountNewPassword.trim() || u.password,
            }
            : u
        );
        setLocalUsers(updatedUsers);
        localStorage.setItem(STORAGE_LOCAL_USERS_KEY, JSON.stringify(updatedUsers));
        handleAuthenticated({
          ...currentUser,
          displayName: accountDisplayName.trim() || currentUser.displayName,
        });
      }
      setAccountNewPassword("");
      setAccountFeedback("✓ Datos actualizados correctamente.");
    } catch (err) {
      setAccountFeedback(err instanceof Error ? err.message : "Error al actualizar.");
    }
  };

  const currentListTasks = useMemo(() => {
    if (!activeList) return [];
    return tasks.filter((t) => t.listId === activeList.id);
  }, [tasks, activeList]);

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

  const pendingDisplayedTasks = useMemo(
    () => displayedTasks.filter((t) => !t.completed),
    [displayedTasks]
  );

  const completedDisplayedTasks = useMemo(
    () => displayedTasks.filter((t) => t.completed),
    [displayedTasks]
  );

  const renderTaskCard = (task: UserTask) => (
    <motion.div
      key={task.id}
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className={`group flex items-start sm:items-center justify-between gap-2.5 sm:gap-3 p-3.5 rounded-2xl border transition-colors ${task.completed
          ? "bg-[#0c0d14] border-white/5 opacity-70"
          : "bg-[#13151f] border-white/5 hover:border-white/15"
        }`}
    >
      <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
        <button
          onClick={() => handleToggleTask(task.id)}
          className={`mt-0.5 sm:mt-0 flex-shrink-0 w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${task.completed
              ? "bg-[#D2FF00] border-[#D2FF00] text-black"
              : "border-zinc-600 hover:border-[#D2FF00]"
            }`}
        >
          <Check className={`w-3.5 h-3.5 stroke-[3] ${task.completed ? "opacity-100" : "opacity-0"}`} />
        </button>

        <div className="flex-1 min-w-0 space-y-1.5">
          <p className={`text-sm font-medium leading-snug break-words ${task.completed ? "line-through text-zinc-500" : "text-zinc-100"
            }`}>
            {task.title}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-500 font-mono">
            {task.createdBy && (
              <span className={`px-1.5 py-0.5 rounded-md ${task.createdBy.toLowerCase() === "geraldine"
                  ? "bg-red-500/20 text-red-300"
                  : "bg-lime-500/20 text-lime-300"
                }`}>
                Por {task.createdBy}
              </span>
            )}
            {task.completed && task.completedAt && (
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400">
                Hecho {task.completedAt}{task.completedBy ? ` · ${task.completedBy}` : ""}
              </span>
            )}
            {task.targetDate && !task.completed && (
              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-300">
                {task.targetDate}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 sm:opacity-40 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => openEditModal(task)}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Editar meta"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => setDeletingTaskId(task.id)}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          title="Eliminar meta"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );

  const shareableUrl =
    typeof window !== "undefined" && activeList?.shareCode
      ? `${window.location.origin}/dashboard?join=${activeList.shareCode}`
      : typeof window !== "undefined" && activeList
        ? `${window.location.origin}/dashboard?list=${activeList.id}`
        : "";

  const handleCopyLink = () => {
    if (!navigator.clipboard || !shareableUrl) return;
    navigator.clipboard.writeText(shareableUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 3000);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#090a0f] flex items-center justify-center text-zinc-400 font-mono text-xs">
        Verificando sesión...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AuthGate
        onAuthenticated={handleAuthenticated}
        localUsers={localUsers}
        onRegisterLocalUser={handleRegisterLocalUser}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#090a0f] text-zinc-100 flex flex-col font-sans selection:bg-[#D2FF00] selection:text-black">

      {/* 1. Header Minimalista */}
      <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-[#090a0f]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 sm:h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">

          {/* Logo & Volver */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-1.5 p-1.5 sm:p-0 text-xs text-zinc-400 hover:text-white transition-colors shrink-0"
              title="Volver al inicio"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline font-mono">Inicio</span>
            </Link>

            <span className="text-zinc-700 hidden sm:inline">/</span>

            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-white text-sm sm:text-base tracking-tight truncate">
                <span className="sm:hidden">{activeList ? `${activeList.coverEmoji} BYD` : "BYD"}</span>
                <span className="hidden sm:inline">
                  {activeList ? `${activeList.coverEmoji} ${activeList.title}` : "Mis Listas"}
                </span>
              </span>
              <span
                title={
                  realtimeStatus === "live"
                    ? "Sincronizado en tiempo real con Supabase"
                    : "Modo local (sin credenciales de Supabase)"
                }
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border shrink-0 ${realtimeStatus === "live"
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                  }`}
              >
                {realtimeStatus === "live" ? (
                  <>
                    <Wifi className="w-2.5 h-2.5" />
                    <span className="hidden sm:inline">En vivo</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-2.5 h-2.5" />
                    <span className="hidden sm:inline">Local</span>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Usuario Logueado + Vincular + Añadir (desktop) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Perfil / Cambiar contraseña */}
            <button
              onClick={() => {
                setAccountFeedback(null);
                setIsAccountModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#151722] hover:bg-[#1c1f2e] border border-white/10 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
              title="Cuenta y contraseña"
            >
              <span>{currentUser.avatarEmoji}</span>
              <span>{currentUser.displayName}</span>
            </button>

            {/* Vincular 2 usuarios */}
            <button
              onClick={() => {
                setLinkFeedback(null);
                setIsLinkModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 text-xs font-semibold transition-all cursor-pointer"
              title="Vincular pareja o compartir"
            >
              <Link2 className="w-3.5 h-3.5 text-[#FF5A5F]" />
              <span className="hidden sm:inline">Vincular</span>
            </button>

            {/* Agregar Meta (solo desktop, en móvil ya está el input rápido debajo) */}
            <button
              onClick={() => setIsNewTaskModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-[#D2FF00] px-3 py-1.5 text-xs font-black uppercase text-black hover:bg-[#bbf246] transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Añadir</span>
            </button>

            {/* Salir / Cambiar cuenta */}
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              title="Cerrar sesión o cambiar usuario"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Contenedor Principal Centrado */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">

        {syncError && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300 flex items-center justify-between">
            <span>{syncError}</span>
            <button onClick={() => setSyncError(null)} className="text-red-200 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Barra de Listas del Usuario (Personales + Vinculadas) */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
          <div className="flex items-center gap-2">
            {lists.map((l) => {
              const isSelected = l.id === activeList?.id;
              const count = tasks.filter((t) => t.listId === l.id).length;
              return (
                <button
                  key={l.id}
                  onClick={() => setActiveListId(l.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${isSelected
                      ? "bg-white text-black font-bold shadow-sm"
                      : "bg-[#151722] text-zinc-400 hover:text-white border border-white/5"
                    }`}
                >
                  <span>{l.coverEmoji}</span>
                  <span>{l.title}</span>
                  {l.isShared && (
                    <Users className={`w-3 h-3 ${isSelected ? "text-[#FF5A5F]" : "text-red-400"}`} />
                  )}
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isSelected ? "bg-black/15 text-black" : "bg-white/5 text-zinc-500"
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

        {/* Tarjeta de Progreso */}
        {activeList && (
          <div className="rounded-2xl bg-gradient-to-r from-[#171320] via-[#141622] to-[#12141d] p-4 sm:p-5 border border-white/10 space-y-3 shadow-xl">
            <div className="flex items-start sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-mono uppercase mb-1.5">
                  {activeList.isShared ? (
                    <span className="text-red-400 inline-flex items-center gap-1.5">
                      <Heart className="w-3 h-3 fill-current shrink-0" />
                      <span className="truncate">Vinculada: {activeList.authorNames.join(" & ")}</span>
                    </span>
                  ) : (
                    <span className="text-[#D2FF00]">Bucket Personal · {currentUser.displayName}</span>
                  )}
                </div>
                <h2 className="text-base sm:text-xl font-bold text-white leading-snug">
                  <span className="mr-1.5">{activeList.coverEmoji}</span>
                  <span>{activeList.title}</span>
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  {completedCount} de {totalCount} metas cumplidas
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="text-right">
                  <span className="text-xl sm:text-2xl font-black text-[#D2FF00]">{progressPercent}%</span>
                  <span className="text-[10px] font-mono text-zinc-500 block uppercase">Logrado</span>
                </div>
                {lists.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDeletingListId(activeList.id)}
                    className="p-1.5 sm:p-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    title="Eliminar esta lista"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="h-2 w-full bg-[#1c1f2e] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF5A5F] via-[#D2FF00] to-emerald-400 transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Input Rápido para Añadir Cosas */}
        <form onSubmit={handleCreateTask} className="flex items-center gap-2 bg-[#13151f] p-1.5 rounded-2xl border border-white/10 focus-within:border-[#D2FF00] transition-colors">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Escribe una nueva meta o plan..."
            className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none min-w-0"
          />
          <button
            type="submit"
            className="flex-shrink-0 inline-flex items-center gap-1 px-3.5 sm:px-4 py-2 rounded-xl bg-[#D2FF00] text-black font-black text-xs uppercase tracking-wider hover:bg-[#bbf246] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Agregar</span>
          </button>
        </form>

        {/* Pestañas de Filtro Rápidas (Apiladas limpiamente en móvil) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="grid grid-cols-3 sm:flex items-center gap-1 bg-[#13151f] p-1 rounded-xl border border-white/5 w-full sm:w-auto">
            <button
              onClick={() => setFilterTab("all")}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg font-medium whitespace-nowrap text-center transition-colors cursor-pointer ${filterTab === "all" ? "bg-white/10 text-white font-bold" : "text-zinc-400 hover:text-white"
                }`}
            >
              Todas ({totalCount})
            </button>
            <button
              onClick={() => setFilterTab("pending")}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg font-medium whitespace-nowrap text-center transition-colors cursor-pointer ${filterTab === "pending" ? "bg-white/10 text-white font-bold" : "text-zinc-400 hover:text-white"
                }`}
            >
              Por hacer ({pendingCount})
            </button>
            <button
              onClick={() => setFilterTab("completed")}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg font-medium whitespace-nowrap text-center transition-colors cursor-pointer ${filterTab === "completed" ? "bg-white/10 text-white font-bold" : "text-zinc-400 hover:text-white"
                }`}
            >
              Hechas ({completedCount})
            </button>
          </div>

          <div className="relative w-full sm:w-48">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar meta..."
              className="w-full bg-[#13151f] border border-white/5 rounded-xl pl-8 pr-3 py-2 sm:py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/20"
            />
          </div>
        </div>

          {/* Lista de Metas con desplazamiento de cosas hechas */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="py-12 flex items-center justify-center gap-2 text-zinc-400 text-xs font-mono">
                <Loader2 className="w-4 h-4 animate-spin text-[#D2FF00]" />
                <span>Cargando tus listas...</span>
              </div>
            ) : displayedTasks.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 text-xs">
                No hay planes aquí todavía. ¡Agrega tu primera meta arriba!
              </div>
            ) : (
                    <>
                      {/* Tareas pendientes arriba */}
                      {pendingDisplayedTasks.length > 0 && (
                        <div className="space-y-2">
                          <AnimatePresence mode="popLayout">
                            {pendingDisplayedTasks.map(renderTaskCard)}
                          </AnimatePresence>
                        </div>
                      )}

                        {/* Sección desplazable/desplegable de cosas hechas abajo */}
                        {completedDisplayedTasks.length > 0 && (
                          <div className="pt-2">
                            {filterTab === "all" && (
                              <button
                                type="button"
                                onClick={() => setShowCompletedSection((prev) => !prev)}
                                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#11131c] hover:bg-[#171925] border border-white/5 text-xs font-mono text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer mb-2"
                              >
                                <span className="flex items-center gap-2">
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Cosas hechas ({completedDisplayedTasks.length})</span>
                                </span>
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform duration-200 ${showCompletedSection ? "rotate-180" : ""
                                    }`}
                                />
                              </button>
                            )}

                            {(filterTab === "completed" || showCompletedSection) && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="space-y-2"
                              >
                                <AnimatePresence mode="popLayout">
                                  {completedDisplayedTasks.map(renderTaskCard)}
                                </AnimatePresence>
                              </motion.div>
                            )}
                          </div>
              )}
                    </>
          )}
                  </div>

                </main>

      {/* MODAL 1: EDITAR TAREA */ }
      { editingTask && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                    <div className="relative w-full max-w-sm rounded-2xl bg-[#141622] p-5 sm:p-6 border border-white/15 shadow-2xl">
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

                      <h3 className="text-base font-bold text-white mb-4">Modificar deseo</h3>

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
                          <label className="block text-[11px] font-mono text-zinc-400 mb-1">Categoría</label>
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
                <div className="relative w-full max-w-xs rounded-2xl bg-[#141622] p-5 border border-red-500/30 shadow-2xl text-center">
                  <div className="flex justify-center mb-3 text-red-400">
                    <Trash2 className="w-8 h-8" />
                  </div>

                  <h3 className="text-sm font-bold text-white mb-1">¿Eliminar esta meta?</h3>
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

            {/* MODAL 2B: CONFIRMAR BORRADO DE LISTA */}
      {deletingListId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-xs rounded-2xl bg-[#141622] p-5 border border-red-500/30 shadow-2xl text-center">
            <div className="flex justify-center mb-3 text-red-400">
              <Trash2 className="w-8 h-8" />
            </div>

            <h3 className="text-sm font-bold text-white mb-1">¿Eliminar esta lista?</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Se eliminarán también todas las metas dentro de esta lista.
            </p>

            <div className="flex gap-2">
              <button
                onClick={confirmDeleteList}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase transition-colors cursor-pointer"
              >
                Sí, Eliminar
              </button>
              <button
                onClick={() => setDeletingListId(null)}
                className="flex-1 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: VINCULAR 2 USUARIOS PARA COMPARTIR LISTA */}
            {isLinkModalOpen && activeList && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                <div className="relative w-full max-w-md rounded-2xl bg-[#141622] p-5 sm:p-6 border border-white/15 shadow-2xl space-y-5">
                  <button
                    onClick={() => setIsLinkModalOpen(false)}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div>
                    <div className="flex items-center gap-2 text-[#FF5A5F] text-xs font-bold uppercase mb-1">
                      <Users className="w-4 h-4" />
                      <span>Vincular Usuarios</span>
                    </div>
                    <h3 className="text-lg font-black text-white">
                      Compartir &ldquo;{activeList.title}&rdquo;
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Miembros actuales:{" "}
                      <strong className="text-zinc-200">{activeList.authorNames.join(", ")}</strong>
                    </p>
                  </div>

                  {/* Opción A: Vincular directamente por username */}
                  <form onSubmit={handleLinkUser} className="space-y-2">
                    <label className="block text-[11px] font-mono text-zinc-300">
                      1. Vincular por usuario (ej: geraldine o alex)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={targetUsername}
                        onChange={(e) => setTargetUsername(e.target.value)}
                        placeholder="Escribe el usuario..."
                        className="flex-1 bg-[#090a0f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                      />
                      <button
                        type="submit"
                        disabled={linkLoading}
                        className="px-3.5 py-2 rounded-xl bg-[#D2FF00] text-black font-bold text-xs uppercase hover:bg-[#bbf246] transition-all cursor-pointer disabled:opacity-60"
                      >
                        Vincular
                      </button>
                    </div>
                  </form>

                  {/* Opción B: Compartir código o link directo */}
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <label className="block text-[11px] font-mono text-zinc-300">
                      2. O envíale este enlace de invitación (Código: {activeList.shareCode || "N/A"})
                    </label>
                    <div className="p-2 rounded-xl bg-[#090a0f] border border-white/10 flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={shareableUrl}
                        className="w-full bg-transparent text-[11px] text-zinc-300 font-mono focus:outline-none select-all"
                      />
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="flex-shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copySuccess ? "¡Copiado!" : "Copiar"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Opción C: Unirse a lista de otra persona por código */}
                  <form onSubmit={handleJoinByCode} className="space-y-2 pt-2 border-t border-white/10">
                    <label className="block text-[11px] font-mono text-zinc-300">
                      3. ¿Tienes un código de invitación? Únete aquí
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={joinCodeInput}
                        onChange={(e) => setJoinCodeInput(e.target.value)}
                        placeholder="Ej: AMOR-2026"
                        className="flex-1 bg-[#090a0f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white uppercase font-mono focus:outline-none focus:border-[#D2FF00]"
                      />
                      <button
                        type="submit"
                        disabled={linkLoading}
                        className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase cursor-pointer"
                      >
                        Unirse
                      </button>
                    </div>
                  </form>

                  {linkFeedback && (
                    <div
                      className={`rounded-xl px-3 py-2 text-xs ${linkFeedback.type === "ok"
                          ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                          : "bg-red-500/15 border border-red-500/30 text-red-300"
                        }`}
                    >
                      {linkFeedback.msg}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* MODAL 4: CUENTA / CAMBIAR CONTRASEÑA */}
            {isAccountModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                <div className="relative w-full max-w-sm rounded-2xl bg-[#141622] p-5 sm:p-6 border border-white/15 shadow-2xl space-y-4">
                  <button
                    onClick={() => setIsAccountModalOpen(false)}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2 text-xs font-mono text-[#D2FF00] uppercase">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Mi Cuenta (@{currentUser.username})</span>
                  </div>

                  <form onSubmit={handleUpdateAccount} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                        Nombre visible
                      </label>
                      <input
                        type="text"
                        value={accountDisplayName}
                        onChange={(e) => setAccountDisplayName(e.target.value)}
                        className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-zinc-400 mb-1">
                        Nueva contraseña (déjalo vacío para mantenerla)
                      </label>
                      <input
                        type="password"
                        value={accountNewPassword}
                        onChange={(e) => setAccountNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D2FF00]"
                      />
                    </div>

                    {accountFeedback && (
                      <p className="text-xs text-emerald-400 font-mono">{accountFeedback}</p>
                    )}

                    <div className="pt-2 flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl bg-[#D2FF00] text-black font-bold text-xs uppercase hover:bg-[#bbf246] cursor-pointer"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAccountModalOpen(false);
                          handleLogout();
                        }}
                        className="px-3 py-2 rounded-xl text-xs text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 cursor-pointer"
                      >
                        Cambiar cuenta
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* MODAL 5: CREAR NUEVA LISTA */}
            {isNewListModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                <div className="relative w-full max-w-sm rounded-2xl bg-[#141622] p-5 sm:p-6 border border-white/10 shadow-2xl">
                  <button
                    onClick={() => setIsNewListModalOpen(false)}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <h3 className="text-base font-bold text-white mb-3">Crear nueva lista</h3>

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

            {/* MODAL 6: DETALLADO PARA AÑADIR */}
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
                    Añadir a &ldquo;{activeList?.title}&rdquo;
                  </h3>

                  <form onSubmit={handleCreateTask} className="space-y-3">
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">¿Qué quieres hacer?</label>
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
              Cargando...
            </div>
          }>
            <DashboardContent />
          </Suspense>
          );
}
