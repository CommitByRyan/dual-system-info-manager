import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionButton, FieldLabel, inputClass } from "@/components/ui-kit";
import { createManagedUser } from "@/features/data/account-api";
import { toUserMessage } from "@/features/data/errors";

export function CreateUserDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (username: string) => void;
}) {
  const allowSelfSignup = import.meta.env.VITE_ALLOW_SELF_SIGNUP === "true";
  const [values, setValues] = useState({ username: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setValues({ username: "", password: "" });
    setError(null);
    setBusy(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const username = values.username.trim();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
      setError("用户名需为 3-20 位字母、数字或下划线");
      return;
    }
    if (values.password.trim().length < 6) {
      setError("初始密码至少 6 位");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await createManagedUser(username, values.password);
      onCreated(username);
      reset();
    } catch (cause) {
      setError(toUserMessage(cause, "创建账号失败，请稍后重试"));
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto border border-line-strong bg-card p-0 shadow-[0_30px_80px_rgb(18_20_19_/_0.28)]">
        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
          <DialogHeader className="space-y-1.5 text-left">
            <p className="label-mono">NEW USER / 新建</p>
            <DialogTitle className="font-display text-xl font-semibold text-ink">创建用户账号</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-archive-green">
              {allowSelfSignup
                ? "对方也可以在独立注册页创建普通账号；这里可直接创建账号并下发初始密码。"
                : "系统不开放自助注册，请把用户名与初始密码交给对方，登录后即可使用工作台。"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <FieldLabel htmlFor="new-username">用户名</FieldLabel>
              <input
                id="new-username"
                value={values.username}
                onChange={(event) => setValues((prev) => ({ ...prev, username: event.target.value }))}
                placeholder="3-20 位字母、数字或下划线"
                className={inputClass}
                autoComplete="off"
                maxLength={20}
              />
            </div>
            <div className="space-y-1.5">
              <FieldLabel htmlFor="new-password">初始密码</FieldLabel>
              <input
                id="new-password"
                type="text"
                value={values.password}
                onChange={(event) => setValues((prev) => ({ ...prev, password: event.target.value }))}
                placeholder="至少 6 位，不含空格"
                className={`${inputClass} font-mono`}
                autoComplete="new-password"
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="border border-destructive/35 bg-destructive/5 px-3 py-2 text-sm leading-relaxed text-destructive">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <ActionButton
              tone="quiet"
              onClick={() => {
                reset();
                onClose();
              }}
              disabled={busy}
            >
              取消
            </ActionButton>
            <ActionButton tone="solid" type="submit" disabled={busy}>
              {busy ? "创建中…" : "创建账号"}
            </ActionButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
