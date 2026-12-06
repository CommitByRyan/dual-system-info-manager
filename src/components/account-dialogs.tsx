import { useEffect, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionButton, FieldLabel, inputClass } from "@/components/ui-kit";
import { renameUser, resetUserPassword } from "@/features/data/account-api";
import { toUserMessage } from "@/features/data/errors";

export function AccountDialogs({
  mode,
  userId,
  currentUsername,
  onClose,
  onDone,
}: {
  mode: "rename" | "password" | null;
  userId: string;
  currentUsername: string;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode) {
      setUsername(currentUsername);
      setPassword("");
      setError(null);
      setBusy(false);
    }
  }, [mode, currentUsername]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !mode) return;

    if (mode === "rename") {
      const next = username.trim();
      if (!/^[A-Za-z0-9_]{3,20}$/.test(next)) {
        setError("用户名需为 3-20 位字母、数字或下划线");
        return;
      }
    } else if (password.trim().length < 6) {
      setError("新密码至少 6 位");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      if (mode === "rename") {
        await renameUser(userId, username.trim());
        onDone("用户名已更新");
      } else {
        await resetUserPassword(userId, password);
        onDone("密码已重置，请把新密码告知该用户");
      }
    } catch (cause) {
      setError(toUserMessage(cause, "操作失败，请稍后重试"));
      setBusy(false);
    }
  }

  const isRename = mode === "rename";

  return (
    <Dialog open={mode !== null} onOpenChange={(next) => (!next && !busy ? onClose() : undefined)}>
      <DialogContent className="max-w-md border border-line-strong bg-card p-0 shadow-[0_30px_80px_rgb(18_20_19_/_0.28)]">
        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
          <DialogHeader className="space-y-1.5 text-left">
            <p className="label-mono">{isRename ? "RENAME / 改名" : "RESET / 重置"}</p>
            <DialogTitle className="font-display text-xl font-semibold text-ink">
              {isRename ? "修改用户名" : "重置登录密码"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-archive-green">
              {isRename
                ? "改名后该用户需使用新用户名登录，历史信息与订阅不受影响。"
                : "重置后旧密码立即失效，请通过可靠渠道把新密码告知该用户。"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <FieldLabel htmlFor={isRename ? "rename-username" : "reset-password"}>
              {isRename ? "新用户名" : "新密码"}
            </FieldLabel>
            {isRename ? (
              <input
                id="rename-username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className={inputClass}
                autoComplete="off"
                maxLength={20}
              />
            ) : (
              <input
                id="reset-password"
                type="text"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="至少 6 位，不含空格"
                className={`${inputClass} font-mono`}
                autoComplete="new-password"
              />
            )}
          </div>

          {error ? (
            <p role="alert" className="border border-destructive/35 bg-destructive/5 px-3 py-2 text-sm leading-relaxed text-destructive">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <ActionButton tone="quiet" onClick={onClose} disabled={busy}>
              取消
            </ActionButton>
            <ActionButton tone="solid" type="submit" disabled={busy}>
              {busy ? "提交中…" : isRename ? "保存用户名" : "确认重置"}
            </ActionButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
