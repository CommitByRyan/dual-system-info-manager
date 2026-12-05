import { useCallback, useEffect, useState } from "react";
import { toUserMessage } from "./errors";

export type AsyncState<T> =
  | { phase: "loading" }
  | { phase: "ready"; data: T }
  | { phase: "error"; message: string };

/**
 * 轻量数据加载：加载中/成功/失败三态 + 手动重试。
 * loader 在依赖变化或重试时重新执行，卸载与旧请求都会被忽略。
 */
export function useAsyncData<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<AsyncState<T>>({ phase: "loading" });
  const [revision, setRevision] = useState(0);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ phase: "loading" });
    loader().then(
      (data) => {
        if (active) setState({ phase: "ready", data });
      },
      (error: unknown) => {
        if (active) {
          setState({ phase: "error", message: toUserMessage(error, "数据加载失败，请稍后重试") });
        }
      }
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, revision, reloadToken]);

  const reload = useCallback(() => setReloadToken((value) => value + 1), []);
  const bump = useCallback(() => setRevision((value) => value + 1), []);
  return { state, reload, setOptimistic: bump };
}