type ErrorLike = { message?: unknown; code?: unknown; status?: unknown };

function pickMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null) {
    const value = (error as ErrorLike).message;
    if (typeof value === "string") return value;
  }
  return "";
}

/** 把数据库/网络错误收敛成面向用户的提示，不直接暴露 PostgREST 细节 */
export function toUserMessage(error: unknown, fallback = "操作失败，请稍后重试"): string {
  const raw = pickMessage(error);
  const lower = raw.toLowerCase();
  if (!raw) return fallback;
  if (lower.includes("jwt") || lower.includes("authentication") || lower.includes("401")) {
    return "登录状态已失效，请重新登录";
  }
  if (lower.includes("permission") || lower.includes("policy") || lower.includes("403") || lower.includes("42501")) {
    return "当前账号没有该操作的权限";
  }
  if (lower.includes("duplicate") || lower.includes("unique")) {
    return "已存在同名内容，请更换后重试";
  }
  if (lower.includes("fetch") || lower.includes("network") || lower.includes("timeout")) {
    return "网络连接异常，请检查网络后重试";
  }
  if (raw.startsWith("信息") || raw.startsWith("账号") || raw.startsWith("链接") || raw.startsWith("密码") || raw.startsWith("请输入")) {
    return raw;
  }
  return fallback;
}