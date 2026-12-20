import type { ReactNode } from "react";

export function Eyebrow({ children, dot = true }: { children: ReactNode; dot?: boolean }) {
  return (
    <p className="flex items-center gap-2 font-hand text-xl font-medium leading-none text-pen">
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />}
      {children}
    </p>
  );
}
