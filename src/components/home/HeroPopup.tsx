import tgdPopupLight from "@/assets/tgd-popup-light.png";
import tgdPopupDark from "@/assets/tgd-popup-dark.png";

/** The extension popup as a small floating card, one image per theme, gently faded out at the bottom. */
export function HeroPopup({ className = "" }: { className?: string }) {
  const card = "w-[320px] h-auto rounded-lg border border-border shadow-xl shadow-foreground/5";
  return (
    <div aria-hidden className={`pointer-events-none ${className}`}>
      <div style={{ maskImage: "linear-gradient(to bottom, black 55%, transparent)" }}>
        <img
          src={tgdPopupLight}
          alt=""
          width={342}
          height={394}
          className={`${card} dark:hidden`}
        />
        <img
          src={tgdPopupDark}
          alt=""
          width={342}
          height={394}
          className={`${card} hidden dark:block`}
        />
      </div>
    </div>
  );
}
