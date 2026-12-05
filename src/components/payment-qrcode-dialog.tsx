import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionButton } from "@/components/ui-kit";
import { createPaymentOrder, queryPaymentOrder } from "@/features/data/payment-api";
import { toUserMessage } from "@/features/data/errors";
import { formatAmount } from "@/lib/format";
import type { PaymentChannel, Subscription } from "@/features/data/types";
import { cn } from "@/lib/utils";

const channels: { id: PaymentChannel; label: string }[] = [
  { id: "wechat", label: "微信支付" },
  { id: "alipay", label: "支付宝" },
];

export function PaymentQrcodeDialog({
  open,
  subscription,
  onClose,
  onPaid,
}: {
  open: boolean;
  subscription: Subscription | null;
  onClose: () => void;
  onPaid: () => void;
}) {
  const [channel, setChannel] = useState<PaymentChannel>("wechat");
  const [retryNonce, setRetryNonce] = useState(0);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const onPaidRef = useRef(onPaid);
  onPaidRef.current = onPaid;

  const subscriptionId = subscription?.id ?? null;

  useEffect(() => {
    if (!open || !subscriptionId) return;
    let cancelled = false;
    setBusy(true);
    setQrDataUrl(null);
    setMessage(null);

    (async () => {
      let result;
      try {
        result = await createPaymentOrder(subscriptionId, channel);
      } catch (cause) {
        result = { ok: false, message: toUserMessage(cause, "支付服务异常，请稍后重试") };
      }
      if (cancelled) return;
      if (result.ok && result.qr) {
        try {
          const dataUrl = await QRCode.toDataURL(result.qr, { margin: 1, width: 240 });
          if (!cancelled) {
            setQrDataUrl(dataUrl);
            setBusy(false);
          }
        } catch {
          if (!cancelled) {
            setMessage("二维码生成失败，请重试");
            setBusy(false);
          }
        }
      } else {
        setBusy(false);
        setMessage(result.message ?? "支付通道未配置");
      }
    })();

    // 轮询查单：通道侧支付成功后云函数写回 paid，这里揭示链接
    const timer = window.setInterval(async () => {
      try {
        const result = await queryPaymentOrder(subscriptionId);
        if (!cancelled && result.status === "paid") {
          window.clearInterval(timer);
          onPaidRef.current();
        }
      } catch {
        // 单次轮询失败静默等待下一轮
      }
    }, 4000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [open, channel, subscriptionId, retryNonce]);

  return (
    <Dialog open={open && subscription !== null} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-semibold text-ink">支付解锁订阅</DialogTitle>
        </DialogHeader>

        {subscription ? (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between border-b border-border pb-3">
              <p className="truncate font-display text-sm font-medium text-ink">{subscription.title}</p>
              <p className="num-display shrink-0 text-xl font-semibold tabular-nums text-primary">
                {formatAmount(subscription.amount)}
              </p>
            </div>

            <div className="flex gap-1.5" role="tablist" aria-label="支付方式">
              {channels.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={channel === item.id}
                  onClick={() => setChannel(item.id)}
                  className={cn(
                    "h-11 flex-1 rounded-sm border font-mono text-[0.68rem] tracking-[0.12em] uppercase transition-colors lg:h-10",
                    channel === item.id
                      ? "border-ink bg-ink text-background"
                      : "border-line-strong text-ink-soft hover:border-ink"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex min-h-[16rem] flex-col items-center justify-center gap-3 rounded-sm border border-border bg-secondary/40 p-5">
              {busy ? (
                <p className="font-mono text-[0.66rem] tracking-[0.14em] text-muted-foreground uppercase">
                  正在创建收款单…
                </p>
              ) : qrDataUrl ? (
                <>
                  <img
                    src={qrDataUrl}
                    alt={`${channel === "wechat" ? "微信" : "支付宝"}收款二维码`}
                    width={220}
                    height={220}
                    className="rounded-sm bg-card p-2 shadow-sm"
                  />
                  <p className="text-center font-mono text-[0.62rem] tracking-[0.08em] text-muted-foreground">
                    扫码付款成功后，链接将自动解锁
                  </p>
                </>
              ) : (
                <div className="space-y-3 text-center">
                  <p role="alert" className="text-sm leading-relaxed text-destructive">
                    {message}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    真实收款需配置商户凭证（微信 / 支付宝环境变量）。
                    配置前可由管理员在推送记录中手动「标记已收款」完成闭环。
                  </p>
                  <ActionButton size="sm" onClick={() => setRetryNonce((n) => n + 1)}>
                    重试
                  </ActionButton>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
