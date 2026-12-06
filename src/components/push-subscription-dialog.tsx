import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PushForm, type PushTarget } from "@/components/push-form";
import type { Subscription } from "@/features/data/types";

export function PushSubscriptionDialog({
  open,
  users,
  initialUserId,
  onClose,
  onPushed,
}: {
  open: boolean;
  users: PushTarget[];
  initialUserId?: string;
  onClose: () => void;
  onPushed?: (subscription: Subscription) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto border border-line-strong bg-card p-0 shadow-[0_30px_80px_rgb(18_20_19_/_0.28)]">
        <div className="space-y-5 p-6 sm:p-7">
          <DialogHeader className="space-y-1.5 text-left">
            <p className="label-mono">PUSH / 推送</p>
            <DialogTitle className="font-display text-xl font-semibold text-ink">推送订阅链接</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              链接会立即出现在该用户的工作台「我的订阅」中，可继续推送多条。
            </DialogDescription>
          </DialogHeader>
          <PushForm users={users} initialUserId={initialUserId} onPushed={onPushed} compact />
        </div>
      </DialogContent>
    </Dialog>
  );
}
