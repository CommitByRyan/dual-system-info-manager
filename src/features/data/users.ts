import { supabase } from "@/supabase/client";
import type { AdminOverview, AdminUserRow, UserDetail, UserRole } from "./types";

type RoleRow = { user_id: string; role: string };

function buildRoleMap(rows: RoleRow[] | null): Map<string, UserRole> {
  const map = new Map<string, UserRole>();
  for (const row of rows ?? []) {
    if (row.role === "admin") map.set(row.user_id, "admin");
    else if (!map.has(row.user_id)) map.set(row.user_id, "user");
  }
  return map;
}

export async function loadAdminOverview(): Promise<AdminOverview> {
  const [profilesResult, rolesResult, entriesResult, subsResult] = await Promise.all([
    supabase.from("profiles").select("id,username,created_at").order("created_at", { ascending: true }),
    supabase.from("user_roles").select("user_id,role"),
    supabase.from("info_entries").select("user_id"),
    supabase.from("subscriptions").select("user_id,amount,payment_status"),
  ]);

  if (profilesResult.error) throw profilesResult.error;
  if (rolesResult.error) throw rolesResult.error;
  if (entriesResult.error) throw entriesResult.error;
  if (subsResult.error) throw subsResult.error;

  const roleMap = buildRoleMap(rolesResult.data);
  const entryCount = new Map<string, number>();
  for (const row of entriesResult.data ?? []) {
    entryCount.set(row.user_id, (entryCount.get(row.user_id) ?? 0) + 1);
  }
  const subCount = new Map<string, number>();
  for (const row of subsResult.data ?? []) {
    subCount.set(row.user_id, (subCount.get(row.user_id) ?? 0) + 1);
  }
  // 金额以分累加再除回，避免浮点误差（numeric 可能以字符串返回）
  let paidCents = 0;
  let pendingCents = 0;
  for (const row of subsResult.data ?? []) {
    if (row.amount === null || row.amount === undefined) continue;
    const cents = Math.round(Number(row.amount) * 100);
    if (row.payment_status === "paid") paidCents += cents;
    else if (row.payment_status === "pending") pendingCents += cents;
  }

  const users: AdminUserRow[] = (profilesResult.data ?? []).map((row) => ({
    id: row.id,
    username: row.username,
    role: roleMap.get(row.id) ?? "user",
    createdAt: row.created_at,
    entryCount: entryCount.get(row.id) ?? 0,
    subscriptionCount: subCount.get(row.id) ?? 0,
  }));

  return {
    users,
    entryTotal: entriesResult.data?.length ?? 0,
    subscriptionTotal: subsResult.data?.length ?? 0,
    paidTotal: paidCents / 100,
    pendingTotal: pendingCents / 100,
  };
}

export async function loadUserAccount(userId: string): Promise<UserDetail | null> {
  const [profileResult, roleResult] = await Promise.all([
    supabase.from("profiles").select("id,username,created_at").eq("id", userId).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", userId),
  ]);

  if (profileResult.error) throw profileResult.error;
  if (roleResult.error) throw roleResult.error;
  if (!profileResult.data) return null;

  const isAdmin = (roleResult.data ?? []).some((row) => row.role === "admin");
  return {
    id: profileResult.data.id,
    username: profileResult.data.username,
    role: isAdmin ? "admin" : "user",
    createdAt: profileResult.data.created_at,
  };
}