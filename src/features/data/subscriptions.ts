import { supabase } from "@/supabase/client";
import type { Subscription, SubscriptionInput, SubscriptionPaymentStatus } from "./types";

const SUB_COLUMNS = "id,user_id,title,url,amount,payment_status,paid_at,created_at";
export const SUB_TITLE_MAX = 30;
export const SUB_AMOUNT_MAX = 99999.99;

type SubRow = {
  id: string;
  user_id: string;
  title: string;
  url: string;
  amount: string | number | null;
  payment_status: string;
  paid_at: string | null;
  created_at: string;
};

function mapSub(row: SubRow): Subscription {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    url: row.url,
    amount: row.amount === null || row.amount === undefined ? null : Number(row.amount),
    paymentStatus: (row.payment_status as SubscriptionPaymentStatus) ?? "free",
    paidAt: row.paid_at,
    createdAt: row.created_at,
  };
}

/** 待支付订阅对普通用户隐藏链接，仅管理员视图可见 */
export function isSubscriptionLocked(subscription: Subscription): boolean {
  return subscription.paymentStatus === "pending";
}

/** 解析金额输入：留空 = 免费直发；填写则必须 >0 且最多两位小数 */
export function parseSubscriptionAmount(raw: string): number | null {
  const text = raw.trim();
  if (!text) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    throw new Error("金额格式不正确，最多两位小数，例如 9.9");
  }
  const value = Number(text);
  if (!(value > 0)) throw new Error("金额需大于 0 元");
  if (value > SUB_AMOUNT_MAX) throw new Error(`金额不能超过 ${SUB_AMOUNT_MAX} 元`);
  return value;
}

export function validateSubscriptionInput(input: SubscriptionInput): SubscriptionInput {
  const title = input.title.trim();
  const url = input.url.trim();
  if (!title) throw new Error("链接名称不能为空");
  if (title.length > SUB_TITLE_MAX) throw new Error(`链接名称不能超过 ${SUB_TITLE_MAX} 字`);
  if (!url) throw new Error("订阅链接不能为空");
  if (!/^https?:\/\/\S+$/i.test(url)) {
    throw new Error("请输入以 http:// 或 https:// 开头的链接");
  }
  try {
    new URL(url);
  } catch {
    throw new Error("请输入以 http:// 或 https:// 开头的链接");
  }
  return { title, url, amount: input.amount };
}

export async function listSubscriptionsByUser(userId: string): Promise<Subscription[]> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select(SUB_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapSub);
}

export async function listAllSubscriptions(): Promise<Subscription[]> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select(SUB_COLUMNS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(200);

  if (error) throw error;
  return (data ?? []).map(mapSub);
}

export async function pushSubscription(
  userId: string,
  input: SubscriptionInput
): Promise<Subscription> {
  const payload = validateSubscriptionInput(input);
  const { data, error } = await supabase
    .from("subscriptions")
    .insert({
      user_id: userId,
      title: payload.title,
      url: payload.url,
      amount: payload.amount,
      payment_status: payload.amount === null ? "free" : "pending",
    })
    .select(SUB_COLUMNS)
    .single();

  if (error) throw error;
  if (!data) throw new Error("订阅推送失败，请重试");
  return mapSub(data);
}

/** 管理员手动确认收款（线下转账 / 回调未达时的兜底） */
export async function markSubscriptionPaid(id: string): Promise<void> {
  const { data, error } = await supabase
    .from("subscriptions")
    .update({ payment_status: "paid", paid_at: new Date().toISOString() })
    .eq("id", id)
    .eq("payment_status", "pending")
    .select("id");

  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error("标记失败：该订阅可能已支付、免费或已被删除");
  }
}

export async function deleteSubscription(id: string): Promise<void> {
  const { data, error } = await supabase.from("subscriptions").delete().eq("id", id).select("id");
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("删除失败，可能已被移除或无权限");
}
