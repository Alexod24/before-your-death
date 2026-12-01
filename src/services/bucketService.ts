import { supabase } from "@/lib/supabase";
import { BucketList, BucketUser, Category, Priority, UserTask } from "@/data/bucketData";

interface DbBucketUserRow {
  username: string;
  display_name: string;
  password: string;
  avatar_emoji: string;
}

interface DbBucketListRow {
  id: string;
  title: string;
  description: string;
  is_shared: boolean;
  cover_emoji: string;
  theme_color: BucketList["themeColor"];
  author_names: string[];
  owner_username?: string;
  member_usernames?: string[];
  share_code?: string | null;
  created_at: string;
}

interface DbBucketTaskRow {
  id: string;
  list_id: string;
  title: string;
  description: string | null;
  category: Category;
  category_label: string;
  completed: boolean;
  completed_at: string | null;
  completed_by: string | null;
  created_at: string;
  created_by: string | null;
  target_date: string | null;
  priority: Priority;
  notes: string | null;
}

export function mapRowToUser(row: DbBucketUserRow): BucketUser {
  return {
    username: row.username,
    displayName: row.display_name,
    avatarEmoji: row.avatar_emoji || "⚡",
  };
}

export function mapRowToList(row: DbBucketListRow): BucketList {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    isShared: row.is_shared,
    coverEmoji: row.cover_emoji,
    themeColor: row.theme_color || "coral",
    authorNames: row.author_names || ["Alex", "Geraldine"],
    ownerUsername: row.owner_username,
    memberUsernames: row.member_usernames,
    shareCode: row.share_code ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapRowToTask(row: DbBucketTaskRow): UserTask {
  return {
    id: row.id,
    listId: row.list_id,
    title: row.title,
    description: row.description ?? undefined,
    category: row.category,
    categoryLabel: row.category_label,
    completed: row.completed,
    completedAt: row.completed_at ?? undefined,
    completedBy: row.completed_by ?? undefined,
    createdAt: row.created_at,
    createdBy: row.created_by ?? undefined,
    targetDate: row.target_date ?? undefined,
    priority: row.priority || "medium",
    notes: row.notes ?? undefined,
  };
}

// ============================================================================
// AUTH: Login, Registro y Cambio de Contraseña
// ============================================================================

export async function loginUserInDb(
  usernameInput: string,
  passwordInput: string
): Promise<BucketUser> {
  if (!supabase) throw new Error("Supabase no configurado");
  const cleanUsername = usernameInput.trim().toLowerCase();

  const { data, error } = await supabase
    .from("bucket_users")
    .select("*")
    .eq("username", cleanUsername)
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error("Usuario no encontrado. Revisa el nombre o crea una cuenta.");
  }

  const userRow = data as DbBucketUserRow;
  if (userRow.password !== passwordInput) {
    throw new Error("Contraseña incorrecta.");
  }

  return mapRowToUser(userRow);
}

export async function registerUserInDb(
  usernameInput: string,
  displayNameInput: string,
  passwordInput: string,
  avatarEmoji = "✨"
): Promise<BucketUser> {
  if (!supabase) throw new Error("Supabase no configurado");
  const cleanUsername = usernameInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (!cleanUsername) throw new Error("Ingresa un usuario válido (letras o números).");
  if (!passwordInput.trim()) throw new Error("Ingresa una contraseña.");

  const { data: existing } = await supabase
    .from("bucket_users")
    .select("username")
    .eq("username", cleanUsername)
    .maybeSingle();

  if (existing) {
    throw new Error(`El usuario "${cleanUsername}" ya existe. Inicia sesión.`);
  }

  const displayName = displayNameInput.trim() || cleanUsername;

  const { data, error } = await supabase
    .from("bucket_users")
    .insert({
      username: cleanUsername,
      display_name: displayName,
      password: passwordInput,
      avatar_emoji: avatarEmoji,
    })
    .select()
    .single();

  if (error) throw error;

  // Crear automáticamente su bucket personal
  const personalListId = `mi-lista-${cleanUsername}-${Date.now()}`;
  const shareCode = `${cleanUsername.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

  await supabase.from("bucket_lists").insert({
    id: personalListId,
    title: `Mi Bucket Personal (${displayName})`,
    description: `Metas y sueños personales de ${displayName}.`,
    is_shared: false,
    cover_emoji: avatarEmoji,
    theme_color: "volt",
    author_names: [displayName],
    owner_username: cleanUsername,
    member_usernames: [cleanUsername],
    share_code: shareCode,
  });

  return mapRowToUser(data as DbBucketUserRow);
}

export async function updateUserCredentialsInDb(
  username: string,
  updates: { displayName?: string; newPassword?: string }
): Promise<BucketUser> {
  if (!supabase) throw new Error("Supabase no configurado");
  const payload: Record<string, string> = {};
  if (updates.displayName?.trim()) payload.display_name = updates.displayName.trim();
  if (updates.newPassword?.trim()) payload.password = updates.newPassword.trim();

  const { data, error } = await supabase
    .from("bucket_users")
    .update(payload)
    .eq("username", username.toLowerCase())
    .select()
    .single();

  if (error) throw error;
  return mapRowToUser(data as DbBucketUserRow);
}

// ============================================================================
// LISTS & VINCULACIÓN DE 2 USUARIOS
// ============================================================================

export async function fetchUserBucketLists(username: string): Promise<BucketList[]> {
  if (!supabase) return [];
  const cleanUsername = username.toLowerCase();

  const { data, error } = await supabase
    .from("bucket_lists")
    .select("*")
    .contains("member_usernames", [cleanUsername])
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data as DbBucketListRow[]).map(mapRowToList);
}

export async function createBucketListInDb(list: BucketList): Promise<BucketList> {
  if (!supabase) throw new Error("Supabase no configurado");
  const shareCode =
    list.shareCode ||
    `BYD-${Math.floor(1000 + Math.random() * 9000)}`;

  const { data, error } = await supabase
    .from("bucket_lists")
    .insert({
      id: list.id,
      title: list.title,
      description: list.description,
      is_shared: list.isShared,
      cover_emoji: list.coverEmoji,
      theme_color: list.themeColor,
      author_names: list.authorNames,
      owner_username: list.ownerUsername || "alex",
      member_usernames: list.memberUsernames || [list.ownerUsername || "alex"],
      share_code: shareCode,
    })
    .select()
    .single();

  if (error) throw error;
  return mapRowToList(data as DbBucketListRow);
}

export async function deleteBucketListInDb(listId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase no configurado");
  const { error } = await supabase.from("bucket_lists").delete().eq("id", listId);
  if (error) throw error;
}

export async function linkUserToListInDb(
  listId: string,
  targetUsernameInput: string
): Promise<BucketList> {
  if (!supabase) throw new Error("Supabase no configurado");
  const targetUsername = targetUsernameInput.trim().toLowerCase();
  if (!targetUsername) throw new Error("Ingresa el nombre de usuario a vincular.");

  // 1. Verificar que el usuario destino exista
  const { data: targetUser, error: userErr } = await supabase
    .from("bucket_users")
    .select("*")
    .eq("username", targetUsername)
    .maybeSingle();

  if (userErr) throw userErr;
  if (!targetUser) {
    throw new Error(`No existe ningún usuario llamado "${targetUsername}".`);
  }

  // 2. Obtener la lista actual
  const { data: listRow, error: listErr } = await supabase
    .from("bucket_lists")
    .select("*")
    .eq("id", listId)
    .single();

  if (listErr) throw listErr;

  const typedList = listRow as DbBucketListRow;
  const typedUser = targetUser as DbBucketUserRow;

  const currentMembers = typedList.member_usernames || [];
  if (currentMembers.includes(targetUsername)) {
    throw new Error(`${typedUser.display_name} ya está vinculado a esta lista.`);
  }

  const nextMembers = [...currentMembers, targetUsername];
  const nextAuthors = Array.from(new Set([...(typedList.author_names || []), typedUser.display_name]));

  const { data: updated, error: updateErr } = await supabase
    .from("bucket_lists")
    .update({
      is_shared: true,
      member_usernames: nextMembers,
      author_names: nextAuthors,
    })
    .eq("id", listId)
    .select()
    .single();

  if (updateErr) throw updateErr;
  return mapRowToList(updated as DbBucketListRow);
}

export async function joinListByShareCodeInDb(
  shareCodeInput: string,
  username: string
): Promise<BucketList> {
  if (!supabase) throw new Error("Supabase no configurado");
  const code = shareCodeInput.trim().toUpperCase();
  const cleanUsername = username.toLowerCase();

  const { data: userRow } = await supabase
    .from("bucket_users")
    .select("*")
    .eq("username", cleanUsername)
    .single();

  const { data: listRow, error } = await supabase
    .from("bucket_lists")
    .select("*")
    .eq("share_code", code)
    .maybeSingle();

  if (error) throw error;
  if (!listRow) throw new Error(`Código "${code}" no encontrado.`);

  const typedList = listRow as DbBucketListRow;
  const currentMembers = typedList.member_usernames || [];
  if (currentMembers.includes(cleanUsername)) {
    return mapRowToList(typedList);
  }

  const displayName = (userRow as DbBucketUserRow | null)?.display_name || cleanUsername;
  const { data: updated, error: updateErr } = await supabase
    .from("bucket_lists")
    .update({
      is_shared: true,
      member_usernames: [...currentMembers, cleanUsername],
      author_names: Array.from(new Set([...(typedList.author_names || []), displayName])),
    })
    .eq("id", typedList.id)
    .select()
    .single();

  if (updateErr) throw updateErr;
  return mapRowToList(updated as DbBucketListRow);
}

// ============================================================================
// TASKS CRUD
// ============================================================================

export async function fetchBucketTasksForLists(listIds: string[]): Promise<UserTask[]> {
  if (!supabase || listIds.length === 0) return [];
  const { data, error } = await supabase
    .from("bucket_tasks")
    .select("*")
    .in("list_id", listIds)
    .order("created_at_ts", { ascending: false });

  if (error) throw error;
  return (data as DbBucketTaskRow[]).map(mapRowToTask);
}

export async function createBucketTaskInDb(task: UserTask): Promise<UserTask> {
  if (!supabase) throw new Error("Supabase no configurado");
  const { data, error } = await supabase
    .from("bucket_tasks")
    .insert({
      id: task.id,
      list_id: task.listId || "amor-contra-viento-y-marea",
      title: task.title,
      description: task.description ?? null,
      category: task.category,
      category_label: task.categoryLabel,
      completed: task.completed,
      completed_at: task.completedAt ?? null,
      completed_by: task.completedBy ?? null,
      created_at: task.createdAt,
      created_by: task.createdBy ?? null,
      target_date: task.targetDate ?? null,
      priority: task.priority,
      notes: task.notes ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return mapRowToTask(data as DbBucketTaskRow);
}

export async function updateBucketTaskInDb(
  id: string,
  updates: Partial<UserTask>
): Promise<UserTask> {
  if (!supabase) throw new Error("Supabase no configurado");

  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.description !== undefined) payload.description = updates.description ?? null;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.categoryLabel !== undefined) payload.category_label = updates.categoryLabel;
  if (updates.completed !== undefined) payload.completed = updates.completed;
  if ("completedAt" in updates) payload.completed_at = updates.completedAt ?? null;
  if ("completedBy" in updates) payload.completed_by = updates.completedBy ?? null;
  if ("targetDate" in updates) payload.target_date = updates.targetDate ?? null;
  if (updates.priority !== undefined) payload.priority = updates.priority;
  if ("notes" in updates) payload.notes = updates.notes ?? null;

  const { data, error } = await supabase
    .from("bucket_tasks")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return mapRowToTask(data as DbBucketTaskRow);
}

export async function deleteBucketTaskInDb(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase no configurado");
  const { error } = await supabase.from("bucket_tasks").delete().eq("id", id);
  if (error) throw error;
}
