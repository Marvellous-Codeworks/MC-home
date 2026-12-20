import type { ReactNode } from "react";

export function SectionHeading({
  title,
  action,
  as: Tag = "h2",
}: {
  title: ReactNode;
  action?: ReactNode;
  as?: "h2" | "h3";
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <Tag className="text-2xl md:text-3xl font-semibold tracking-[-0.02em]">{title}</Tag>
      {action}
    </div>
  );
}
