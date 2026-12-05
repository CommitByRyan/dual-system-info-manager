// 支付通道 Edge Function：微信 Native / 支付宝当面付扫码收款。
// 动作：create-order（下单返回二维码内容）、query（主动查单）、?notify=wechat|alipay（异步回调）。
// 商户凭证全部来自环境变量（cloud set-secret），缺失时 fail-fast 返回"通道未配置"。
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const fn = "payment";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, oneday-app-id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const jsonHeaders = { ...corsHeaders, "Content-Type": "application/json" };

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

function env(name: string): string | null {
  const value = Deno.env.get(name);
  return value && value.trim() ? value.trim() : null;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

// ---------- 密码学工具（Web Crypto，Deno 原生支持） ----------
function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64.replace(/\s/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function pemToDer(pemOrB64: string): Uint8Array {
  if (pemOrB64.includes("-----")) {
    const body = pemOrB64.split(/-----[^-]+-----/).filter((s) => s.trim());
    return base64ToBytes(body.join(""));
  }
  return base64ToBytes(pemOrB64);
}

async function importPrivate(pemOrB64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "pkcs8",
    pemToDer(pemOrB64) as unknown as ArrayBuffer,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

async function importPublic(b64OrPem: string): Promise<CryptoKey> {
  const der = pemToDer(b64OrPem);
  // 支付宝公钥为 PKCS#8 包装的 SPKI：直接尝试 spki，失败则跳过前 26 字节头再试
  try {
    return await crypto.subtle.importKey(
      "spki",
      der as unknown as ArrayBuffer,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
  } catch {
    return await crypto.subtle.importKey(
      "spki",
      der.subarray(26) as unknown as ArrayBuffer,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
  }
}

async function rsaSign(key: CryptoKey, message: string): Promise<string> {
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(message));
  let bin = "";
  new Uint8Array(sig).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

async function rsaVerify(key: CryptoKey, message: string, signatureB64: string): Promise<boolean> {
  try {
    return await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      base64ToBytes(signatureB64) as unknown as ArrayBuffer,
      new TextEncoder().encode(message),
    );
  } catch {
    return false;
  }
}

async function aesGcmDecrypt(keyB64: string, nonceB64: string, aad: string, cipherB64: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    base64ToBytes(keyB64) as unknown as ArrayBuffer,
    { name: "AES-GCM" },
    false,
    ["decrypt"],
  );
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: base64ToBytes(nonceB64) as unknown as ArrayBuffer,
      additionalData: new TextEncoder().encode(aad) as unknown as ArrayBuffer,
      tagLength: 128,
    },
    key,
    base64ToBytes(cipherB64) as unknown as ArrayBuffer,
  );
  return new TextDecoder().decode(plain);
}

function randomString(len: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  for (let i = 0; i < len; i++) out += chars[bytes[i] % chars.length];
  return out;
}

// ---------- 数据与权限 ----------
type SubRow = { id: string; user_id: string; title: string; amount: number | string | null; payment_status: string; out_trade_no: string | null };

async function loadSub(id: string): Promise<SubRow | null> {
  const { data } = await supabaseAdmin.from("subscriptions").select("id,user_id,title,amount,payment_status,out_trade_no").eq("id", id).maybeSingle();
  return (data as SubRow) ?? null;
}

async function markPaid(id: string, outTradeNo?: string): Promise<void> {
  const patch: Record<string, unknown> = { payment_status: "paid", paid_at: new Date().toISOString() };
  if (outTradeNo) patch.out_trade_no = outTradeNo;
  await supabaseAdmin.from("subscriptions").update(patch).eq("id", id).eq("payment_status", "pending");
}

function cents(sub: SubRow): number {
  return Math.round(Number(sub.amount ?? 0) * 100);
}

async function callerUid(req: Request): Promise<string | null> {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const anon = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data } = await anon.auth.getUser();
  return data.user?.id ?? null;
}

async function canAccess(uid: string | null, sub: SubRow): Promise<boolean> {
  if (!uid) return false;
  if (sub.user_id === uid) return true;
  const { data } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", uid).eq("role", "admin").maybeSingle();
  return Boolean(data);
}

function notifyUrl(req: Request, channel: string): string {
  const base = env("PAY_NOTIFY_BASE_URL");
  const origin = base ?? new URL(req.url).origin;
  return `${origin}/functions/v1/payment?notify=${channel}`;
}

// ---------- 微信 Native ----------
async function wechatAuthHeader(method: string, urlPath: string, body: string): Promise<string | null> {
  const mchid = env("WECHAT_MCHID");
  const serial = env("WECHAT_CERT_SERIAL");
  const privateKey = env("WECHAT_PRIVATE_KEY");
  if (!mchid || !serial || !privateKey) return null;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = randomString(32);
  const message = `${method}\n${urlPath}\n${timestamp}\n${nonce}\n${body}\n`;
  const signature = await rsaSign(await importPrivate(privateKey), message);
  return `WECHATPAY2-SHA256-RSA2048 mchid="${mchid}",nonce_str="${nonce}",signature="${signature}",timestamp="${timestamp}",serial_no="${serial}"`;
}

const WECHAT_HOST = "https://api.mch.weixin.qq.com";

async function wechatNativePrepay(sub: SubRow, req: Request): Promise<{ qr?: string; message?: string }> {
  const appid = env("WECHAT_APPID");
  const mchid = env("WECHAT_MCHID");
  if (!appid || !mchid) return { message: "支付通道未配置：缺少微信商户凭证。" };
  const urlPath = "/v3/pay/transactions/native";
  const outTradeNo = `SUB${Date.now()}${randomString(6)}`;
  const body = JSON.stringify({
    appid,
    mchid,
    description: `订阅：${sub.title}`.slice(0, 120),
    out_trade_no: outTradeNo,
    notify_url: notifyUrl(req, "wechat"),
    amount: { total: cents(sub), currency: "CNY" },
  });
  const auth = await wechatAuthHeader("POST", urlPath, body);
  if (!auth) return { message: "支付通道未配置：缺少微信商户私钥/证书序列号。" };
  const response = await fetch(WECHAT_HOST + urlPath, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: auth },
    body,
  });
  const result = (await response.json()) as { code_url?: string; message?: string };
  if (!response.ok || !result.code_url) return { message: `微信下单失败：${result.message ?? response.status}` };
  await supabaseAdmin.from("subscriptions").update({ out_trade_no: outTradeNo }).eq("id", sub.id);
  return { qr: result.code_url };
}

async function wechatQueryOrder(outTradeNo: string, mchid: string): Promise<boolean> {
  const urlPath = `/v3/pay/transactions/out-trade-no/${outTradeNo}?mchid=${mchid}`;
  const auth = await wechatAuthHeader("GET", urlPath, "");
  if (!auth) return false;
  const response = await fetch(WECHAT_HOST + urlPath, { headers: { Accept: "application/json", Authorization: auth } });
  if (!response.ok) return false;
  const result = (await response.json()) as { trade_state?: string };
  return result.trade_state === "SUCCESS";
}

// ---------- 支付宝当面付 ----------
function alipayParams(bizContent: string, req: Request, method: string): Record<string, string> {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    app_id: env("ALIPAY_APP_ID")!,
    method,
    format: "JSON",
    charset: "utf-8",
    sign_type: "RSA2",
    timestamp: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
    version: "1.0",
    notify_url: notifyUrl(req, "alipay"),
    biz_content: bizContent,
  };
}

function buildQueryString(params: Record<string, string>): string {
  return Object.keys(params)
    .filter((k) => params[k] !== "" && k !== "sign")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
}

async function alipayRequest(req: Request, bizContent: string, method: string): Promise<Record<string, unknown> | null> {
  const appId = env("ALIPAY_APP_ID");
  const privateKey = env("ALIPAY_PRIVATE_KEY");
  if (!appId || !privateKey) return null;
  const params = alipayParams(bizContent, req, method);
  params.sign = await rsaSign(await importPrivate(privateKey), buildQueryString(params));
  const form = Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");
  const response = await fetch("https://openapi.alipay.com/gateway.do?charset=utf-8", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: form,
  });
  return (await response.json()) as Record<string, unknown>;
}

async function alipayPrecreate(sub: SubRow, req: Request): Promise<{ qr?: string; message?: string }> {
  const outTradeNo = `SUB${Date.now()}${randomString(6)}`;
  const result = await alipayRequest(
    req,
    JSON.stringify({ out_trade_no: outTradeNo, total_amount: Number(sub.amount ?? 0).toFixed(2), subject: `订阅：${sub.title}`.slice(0, 100) }),
    "alipay.trade.precreate",
  );
  if (!result) return { message: "支付通道未配置：缺少支付宝应用凭证。" };
  const resp = result.alipay_trade_precreate_response as { code?: string; msg?: string; qr_code?: string } | undefined;
  if (!resp?.qr_code) return { message: `支付宝下单失败：${resp?.msg ?? JSON.stringify(result).slice(0, 120)}` };
  await supabaseAdmin.from("subscriptions").update({ out_trade_no: outTradeNo }).eq("id", sub.id);
  return { qr: resp.qr_code };
}

async function alipayQuery(outTradeNo: string, req: Request): Promise<boolean> {
  const result = await alipayRequest(req, JSON.stringify({ out_trade_no: outTradeNo }), "alipay.trade.query");
  const resp = result?.alipay_trade_query_response as { trade_status?: string } | undefined;
  return resp?.trade_status === "TRADE_SUCCESS" || resp?.trade_status === "TRADE_FINISHED";
}

// ---------- 回调 ----------
async function handleWechatNotify(req: Request): Promise<Response> {
  const apiV3Key = env("WECHAT_APIV3_KEY");
  if (!apiV3Key) return json({ code: "FAIL", message: "not configured" }, 400);
  try {
    const raw = await req.text();
    const payload = JSON.parse(raw) as {
      resource?: { ciphertext?: string; nonce?: string; associated_data?: string };
    };
    const res = payload.resource;
    if (!res?.ciphertext || !res.nonce) throw new Error("missing resource");
    // 能用 APIv3 密钥成功 AES-GCM 解密即视为来源可信（密钥仅商户与微信持有）
    const plain = await aesGcmDecrypt(apiV3Key, res.nonce, res.associated_data ?? "", res.ciphertext);
    const trade = JSON.parse(plain) as { out_trade_no?: string; trade_state?: string };
    if (trade.trade_state === "SUCCESS" && trade.out_trade_no) {
      const { data } = await supabaseAdmin.from("subscriptions").select("id").eq("out_trade_no", trade.out_trade_no).maybeSingle();
      if (data) await markPaid(data.id as string);
      console.info(`[${fn}] wechat notify paid ${trade.out_trade_no}`);
    }
    return json({ code: "SUCCESS", message: "OK" });
  } catch (error) {
    console.error(`[${fn}] wechat notify failed: ${error instanceof Error ? error.message : String(error)}`);
    return json({ code: "FAIL", message: "invalid" }, 400);
  }
}

async function handleAlipayNotify(req: Request): Promise<Response> {
  try {
    const raw = await req.text();
    const params: Record<string, string> = {};
    for (const pair of raw.split("&")) {
      const idx = pair.indexOf("=");
      if (idx > 0) params[pair.slice(0, idx)] = decodeURIComponent(pair.slice(idx + 1));
    }
    const publicKey = env("ALIPAY_PUBLIC_KEY");
    if (!publicKey || !params.sign) return new Response("not configured", { status: 400 });
    const signed = buildQueryString(params);
    const ok = await rsaVerify(await importPublic(publicKey), signed, params.sign);
    if (!ok) {
      console.warn(`[${fn}] alipay notify sign verify failed`);
      return new Response("invalid sign", { status: 400 });
    }
    if ((params.trade_status === "TRADE_SUCCESS" || params.trade_status === "TRADE_FINISHED") && params.out_trade_no) {
      const { data } = await supabaseAdmin.from("subscriptions").select("id").eq("out_trade_no", params.out_trade_no).maybeSingle();
      if (data) await markPaid(data.id as string);
      console.info(`[${fn}] alipay notify paid ${params.out_trade_no}`);
    }
    return new Response("success");
  } catch (error) {
    console.error(`[${fn}] alipay notify failed: ${error instanceof Error ? error.message : String(error)}`);
    return new Response("fail", { status: 400 });
  }
}

// ---------- 入口 ----------
Deno.serve(async (req) => {
  const requestId = crypto.randomUUID().slice(0, 8);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  try {
    const notify = new URL(req.url).searchParams.get("notify");
    if (notify === "wechat") return await handleWechatNotify(req);
    if (notify === "alipay") return await handleAlipayNotify(req);

    const body = (await req.json()) as { action?: string; subscriptionId?: string; channel?: string };
    const uid = await callerUid(req);
    if (!body.subscriptionId || !uid) return json({ ok: false, message: "缺少登录态或订阅参数" }, 401);

    const sub = await loadSub(body.subscriptionId);
    if (!sub) return json({ ok: false, message: "订阅不存在" }, 404);
    if (!(await canAccess(uid, sub))) return json({ ok: false, message: "无权操作该订阅" }, 403);
    console.info(`[${fn}] request ${requestId} action=${body.action} sub=${sub.id.slice(0, 8)} status=${sub.payment_status}`);

    if (sub.payment_status === "paid" || sub.payment_status === "free") {
      return json({ ok: true, status: sub.payment_status });
    }

    if (body.action === "query") {
      const mchid = env("WECHAT_MCHID");
      const paid = sub.out_trade_no
        ? await wechatQueryOrder(sub.out_trade_no, mchid ?? "").catch(() => false) ||
          await alipayQuery(sub.out_trade_no, req).catch(() => false)
        : false;
      if (paid) await markPaid(sub.id);
      return json({ ok: true, status: paid ? "paid" : "pending" });
    }

    if (body.action === "create-order") {
      const channel = body.channel === "alipay" ? "alipay" : "wechat";
      const result = channel === "alipay" ? await alipayPrecreate(sub, req) : await wechatNativePrepay(sub, req);
      if (result.qr) return json({ ok: true, qr: result.qr, channel, status: "pending" });
      return json({ ok: false, message: result.message ?? "支付通道未配置。", status: "pending" });
    }

    return json({ ok: false, message: "未知动作" }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[${fn}] failed ${requestId}: ${message}`);
    return json({ ok: false, message: "支付服务异常，请稍后重试" }, 500);
  }
});
