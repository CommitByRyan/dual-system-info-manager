export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`grid h-9 w-9 place-items-center font-display text-base font-bold ${
          inverse ? "bg-background text-ink" : "bg-ink text-background"
        }`}
        aria-hidden
      >
        信
      </span>
      <div className="leading-tight">
        <p className={`font-display text-sm font-semibold tracking-tight ${inverse ? "text-background" : "text-ink"}`}>
          信息管理平台
        </p>
        <p
          className={`font-mono text-[0.6rem] tracking-[0.22em] ${
            inverse ? "text-background/55" : "text-muted-foreground"
          }`}
        >
          INFOHUB / V1
        </p>
      </div>
    </div>
  );
}