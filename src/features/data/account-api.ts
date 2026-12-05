import { projectUrlId, supabase, supabaseAnonKey, supabaseUrl } from "@/supabase/client";

type AdminAction = "create-user" | "update-username" | "reset-password";

type CallPayload = {
  action: AdminAction;
  userId?: string;
  username?: string;
  password?: string;
};

type CallResult = { user?: { id: string; username: string } };

async function callAdminAccount(payload: CallPayload): Promise<CallResult> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw new Error("登录状态读取失败，请重新登录");
  const token = sessionData.session?.access_token;
  if (!token) throw new Error("登录状态已失效，请重新登录");

  const response = await fetch(`${supabaseUrl}/functions/v1/admin-account`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
      "OneDay-App-Id": projectUrlId,
    },
    body: JSON.stringify(payload),
  });

  let result: { error?: string } & CallResult = {};
  try {
    result = (await response.json()) as { error?: string } & CallResult;
  } catch {
    result = {};
  }

  if (!response.ok) {
    throw new Error(result.error ?? "操作失败，请稍后重试");
  }
  return result;
}

export function createManagedUser(username: string, password: string): Promise<CallResult> {
  return callAdminAccount({ action: "create-user", username, password });
}

export function renameUser(userId: string, username: string): Promise<CallResult> {
  return callAdminAccount({ action: "update-username", userId, username });
}

export function resetUserPassword(userId: string, password: string): Promise<CallResult> {
  return callAdminAccount({ action: "reset-password", userId, password });
}
