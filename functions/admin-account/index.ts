// 管理员账号操作：创建用户、改用户名、重置密码。
// 这些操作需要 service role，前端不可直接调用 Supabase Admin API，故放在 Edge Function。
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const functionName = 'admin-account';
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, oneday-app-id',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function readUsername(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!USERNAME_PATTERN.test(raw)) {
    throw new Error('用户名需为 3-20 位字母、数字或下划线');
  }
  return raw;
}

function readPassword(value: unknown): string {
  const raw = typeof value === 'string' ? value : '';
  if (raw.trim().length < 6) {
    throw new Error('密码至少 6 位');
  }
  if (/\s/.test(raw)) {
    throw new Error('密码不能包含空格');
  }
  return raw;
}

function readId(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!/^[0-9a-fA-F-]{36}$/.test(raw)) {
    throw new Error('用户标识无效');
  }
  return raw;
}

function toFriendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('already') || lower.includes('exists') || lower.includes('duplicate')) {
    return '该用户名已存在';
  }
  if (lower.includes('weak') || lower.includes('password')) {
    return '密码不符合要求，请更换后重试';
  }
  return '账号操作失败，请稍后重试';
}

Deno.serve(async (req) => {
  const requestId = crypto.randomUUID().slice(0, 8);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: '只支持 POST 请求' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceKey) {
    console.error(`[${functionName}] missing env ${requestId}`);
    return json({ error: '服务端配置缺失，请联系管理员' }, 500);
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return json({ error: '请先登录' }, 401);

  const userClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authHeader } },
  });
  const { data: identity, error: identityError } = await userClient.auth.getUser();
  if (identityError || !identity.user) return json({ error: '登录状态已失效，请重新登录' }, 401);

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: isAdmin, error: roleError } = await admin.rpc('has_role', {
    _user_id: identity.user.id,
    _role: 'admin',
  });
  if (roleError) {
    console.error(`[${functionName}] role check failed ${requestId}: ${roleError.message}`);
    return json({ error: '权限校验失败，请稍后重试' }, 500);
  }
  if (isAdmin !== true) return json({ error: '没有管理权限' }, 403);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: '请求格式不正确' }, 400);
  }

  const action = typeof body.action === 'string' ? body.action : '';
  console.info(`[${functionName}] action=${action} request=${requestId}`);

  try {
    if (action === 'create-user') {
      const username = readUsername(body.username);
      const password = readPassword(body.password);
      const { data: existing, error: existingError } = await admin
        .from('profiles')
        .select('id')
        .ilike('username', username);
      if (existingError) throw new Error(existingError.message);
      if (existing && existing.length > 0) return json({ error: '该用户名已存在' }, 400);

      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email: `${username}@meoo.local`,
        password,
        email_confirm: true,
        user_metadata: { username },
      });
      if (createError || !created.user) {
        const message = createError?.message ?? '创建账号失败';
        console.error(`[${functionName}] create failed ${requestId}: ${message}`);
        return json({ error: toFriendlyAuthError(message) }, 400);
      }
      const userId = created.user.id;
      const { data: profile } = await admin
        .from('profiles')
        .select('id')
        .eq('id', userId)
        .maybeSingle();
      if (!profile) {
        const { error: profileError } = await admin
          .from('profiles')
          .insert({ id: userId, username });
        if (profileError) {
          console.error(`[${functionName}] profile fallback failed ${requestId}: ${profileError.message}`);
          return json({ error: '账号已创建，但档案写入失败，请重试或联系维护者' }, 500);
        }
      }
      const { error: roleInsertError } = await admin
        .from('user_roles')
        .upsert({ user_id: userId, role: 'user' }, { onConflict: 'user_id,role' });
      if (roleInsertError) {
        console.error(`[${functionName}] role insert failed ${requestId}: ${roleInsertError.message}`);
        return json({ error: '账号已创建，但角色写入失败，请重试' }, 500);
      }
      return json({ user: { id: userId, username } });
    }

    if (action === 'update-username') {
      const userId = readId(body.userId);
      const username = readUsername(body.username);
      const { data: existing, error: existingError } = await admin
        .from('profiles')
        .select('id')
        .ilike('username', username);
      if (existingError) throw new Error(existingError.message);
      if (existing && existing.some((row) => row.id !== userId)) {
        return json({ error: '该用户名已存在' }, 400);
      }
      // 登录名按 `${username}@meoo.local` 合成邮箱映射，改名必须同步邮箱，否则该账号无法再登录。
      const nextEmail = `${username.toLowerCase()}@meoo.local`;
      console.info(`[${functionName}] rename sync email ${requestId}: ${userId} -> ${nextEmail}`);
      const { error: authError } = await admin.auth.admin.updateUserById(userId, {
        email: nextEmail,
        user_metadata: { username },
      });
      if (authError) {
        console.error(`[${functionName}] rename auth failed ${requestId}: ${authError.message}`);
        return json({ error: toFriendlyAuthError(authError.message) }, 400);
      }
      const { data: updated, error: profileError } = await admin
        .from('profiles')
        .update({ username })
        .eq('id', userId)
        .select('id');
      if (profileError) return json({ error: '用户名更新失败，请稍后重试' }, 500);
      if (!updated || updated.length === 0) return json({ error: '未找到该用户' }, 404);
      return json({ ok: true });
    }

    if (action === 'reset-password') {
      const userId = readId(body.userId);
      const password = readPassword(body.password);
      const { error: authError } = await admin.auth.admin.updateUserById(userId, { password });
      if (authError) return json({ error: toFriendlyAuthError(authError.message) }, 400);
      return json({ ok: true });
    }

    return json({ error: '不支持的操作' }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[${functionName}] failed ${requestId}: ${message}`);
    if (message.includes('用户名') || message.includes('密码') || message.includes('标识')) {
      return json({ error: message }, 400);
    }
    return json({ error: '操作失败，请稍后重试' }, 500);
  }
});
