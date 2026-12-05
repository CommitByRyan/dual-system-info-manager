import { supabase } from "@/supabase/client";
import type { Subscription, SubscriptionInput, SubscriptionPaymentStatus } from "./types";

const SUB_COLUMNS = "id,user_id,title,url,amount,payment_status,paid_at,created_at";
export const SUB_TITLE_MAX = 30;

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
  return { title, url, amount: null };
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
      amount: null,
      payment_status: "free",
    })
    .select(SUB_COLUMNS)
    .single();

  if (error) throw error;
  if (!data) throw new Error("订阅推送失败，请重试");
  return mapSub(data);
}

export async function deleteSubscription(id: string): Promise<void> {
  const { data, error } = await supabase.from("subscriptions").delete().eq("id", id).select("id");
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("删除失败，可能已被移除或无权限");
}
