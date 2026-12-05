import { projectUrlId, supabase, supabaseAnonKey, supabaseUrl } from "@/supabase/client";
import type { PaymentChannel, SubscriptionPaymentStatus } from "./types";

export type PaymentOrderResult = {
  ok: boolean;
  message?: string;
  /** 扫码支付内容（微信 code_url / 支付宝 qr_code），前端本地渲染二维码 */
  qr?: string;
  channel?: PaymentChannel;
  status?: SubscriptionPaymentStatus;
};

async function callPayment(body: Record<string, unknown>): Promise<PaymentOrderResult> {
  const session = (await supabase.auth.getSession()).data.session;
  const response = await fetch(`${supabaseUrl}/functions/v1/payment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
      apikey: supabaseAnonKey,
      "OneDay-App-Id": projectUrlId,
    },
    body: JSON.stringify(body),
  });

  let result: PaymentOrderResult;
  try {
    result = (await response.json()) as PaymentOrderResult;
  } catch {
    throw new Error("支付服务响应异常，请稍后重试");
  }
  if (!response.ok && !result.message) {
    throw new Error("支付服务暂不可用，请稍后重试");
  }
  return result;
}

/** 为待支付订阅创建官方收款单，返回二维码内容 */
export function createPaymentOrder(subscriptionId: string, channel: PaymentChannel) {
  return callPayment({ action: "create-order", subscriptionId, channel });
}

/** 主动向支付通道查单；通道确认成功后云函数会写回 paid */
export function queryPaymentOrder(subscriptionId: string) {
  return callPayment({ action: "query", subscriptionId });
}
