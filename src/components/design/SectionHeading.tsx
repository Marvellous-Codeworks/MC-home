import type { ReactNode } from "react";
import { Eyebrow } from "./Eyebrow";

export function SectionHeading({
  title,
  eyebrow,
  action,
  as: Tag = "h2",
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  action?: ReactNode;
  as?: "h2" | "h3";
}) {
  return (
    <div className="flex flex-col gap-2">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <div className="flex items-baseline justify-between gap-4">
        <Tag className="text-2xl md:text-3xl font-semibold tracking-[-0.02em]">{title}</Tag>
        {action}
      </div>
    </div>
  );
}
