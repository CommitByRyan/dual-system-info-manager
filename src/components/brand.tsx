export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`grid h-10 w-10 place-items-center border font-display text-base font-bold ${
          inverse ? "border-background/40 bg-background text-ink" : "border-ink bg-ink text-background"
        }`}
        aria-hidden
      >
        信
      </span>
      <div className="leading-none">
        <p className={`font-display text-[0.95rem] font-semibold tracking-tight ${inverse ? "text-background" : "text-ink"}`}>
          信息管理平台
        </p>
        <p
          className={`mt-1.5 font-mono text-[0.56rem] tracking-[0.24em] ${
            inverse ? "text-background/60" : "text-muted-foreground"
          }`}
        >
          INFOHUB · ARCHIVE
        </p>
      </div>
    </div>
  );
}
