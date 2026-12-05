-- 订阅改为免费直发：历史待支付与已支付订阅统一为免费状态。

UPDATE public.subscriptions
SET
  payment_status = 'free',
  amount = NULL,
  paid_at = NULL,
  out_trade_no = NULL
WHERE payment_status <> 'free';
