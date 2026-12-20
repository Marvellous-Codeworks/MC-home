import type { ReactNode } from "react";

export function Eyebrow({ children, dot = true }: { children: ReactNode; dot?: boolean }) {
  return (
    <p className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />}
      {children}
    </p>
  );
}
