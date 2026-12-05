import { useEffect, useState } from "react";
import { useAuth } from "@/features/supabase-auth-runtime";
import { supabase } from "@/supabase/client";
import type { UserRole } from "@/features/data/types";

export type Viewer = { id: string; username: string; role: UserRole };

export type ViewerState =
  | { phase: "loading" }
  | { phase: "ready"; viewer: Viewer }
  | { phase: "error"; message: string };

// 同一会话内角色只查一次，避免路由重挂载反复请求。
const viewerCache = new Map<string, Promise<Viewer>>();

async function loadViewer(userId: string): Promise<Viewer> {
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, username")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) throw new Error("账号资料读取失败");
  if (!profile) throw new Error("账号资料尚未建立，请联系管理员");

  const { data: roleRows, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);

  // 查询失败只代表结论未知，不能据此降级为普通用户
  if (roleError) throw new Error("角色读取失败");

  const role: UserRole = (roleRows ?? []).some((row) => row.role === "admin") ? "admin" : "user";
  return { id: profile.id, username: profile.username, role };
}

export function useViewer(): ViewerState {
  const { status, user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState<ViewerState>({ phase: "loading" });

  useEffect(() => {
    if (status !== "authenticated" || !userId) {
      setState({ phase: "loading" });
      return;
    }
    let active = true;
    let pending = viewerCache.get(userId);
    if (!pending) {
      pending = loadViewer(userId);
      viewerCache.set(userId, pending);
      pending.catch(() => viewerCache.delete(userId));
    }
    pending.then(
      (viewer) => {
        if (active) setState({ phase: "ready", viewer });
      },
      (reason) => {
        console.error("[viewer] 角色/资料读取失败", { userId, reason });
        if (active) setState({ phase: "error", message: "账号信息加载失败，请刷新页面重试" });
      }
    );
    return () => {
      active = false;
    };
  }, [status, userId]);

  return state;
}

export function clearViewerCache(): void {
  viewerCache.clear();
}