import { useI18n } from "@/lib/i18n";
import { CTA_PRIMARY, CTA_SECONDARY } from "@/lib/design/cta";
import { Eyebrow } from "@/components/design/Eyebrow";
import { formatCompact, formatThousands, formatUsersTotal, type Proof } from "@/lib/home-proof";
import { Highlight } from "@/components/sketch/Highlight";
import { PencilFrame } from "@/components/sketch/PencilFrame";
import { PenNote } from "@/components/sketch/PenNote";
import { MarkerCircle } from "@/components/sketch/MarkerCircle";
import { StickyNote } from "@/components/sketch/StickyNote";
import { ConstructionLines } from "@/components/sketch/ConstructionLines";
import mascot from "@/assets/suspendy-guy-success.webp";

export interface HeroProofState {
  proof: Proof;
  extensionsLoading: boolean;
  starsLoading: boolean;
}

function ProofItem({
  value,
  label,
  loading,
  circled = false,
}: {
  value: string;
  label: string;
  loading: boolean;
  circled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
        {loading ? (
          <span className="inline-block h-7 w-16 bg-muted animate-pulse rounded-sm" />
        ) : circled ? (
          <MarkerCircle delay={1100}>{value}</MarkerCircle>
        ) : (
          value
        )}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

/** Static home hero: the extensions pitch, the mascot, and the totals that back it. */
export function HomeHero({ proof, extensionsLoading, starsLoading }: HeroProofState) {
  const { t } = useI18n();
  return (
    <header id="hero" className="px-6 pt-8 md:pt-10 pb-14 md:pb-16">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-[1fr_1.05fr] gap-12 items-center">
          <div>
            <div className="mb-6">
              <Eyebrow>{t("hero.ext.eyebrow")}</Eyebrow>
            </div>
            <h1 className="text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
              {t("hero.title.a")}
              <Highlight delay={350}>{t("hero.title.b")}</Highlight>
              {t("hero.title.c")}
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-[50ch] text-pretty">
              {t("hero.ext.subtitle")}
            </p>
            <div className="relative mt-8 flex flex-wrap items-center gap-3 md:pb-9">
              <a href="/tms" className={CTA_PRIMARY}>
                {t("tms.name")}
              </a>
              <PencilFrame inline delay={600}>
                <a href="/tgd" className={`${CTA_SECONDARY} border-transparent! bg-transparent!`}>
                  {t("tgd.name")}
                </a>
              </PencilFrame>
              <PenNote
                arrow="up-left"
                hideBelow="md"
                delay={900}
                rotate={-3}
                className="bottom-0 left-24"
              >
                {t("sketch.start")}
              </PenNote>
            </div>
          </div>
          <div aria-hidden className="relative hidden lg:flex items-center justify-center">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-warm opacity-50 blur-3xl dark:opacity-15" />
            <div className="relative h-[440px] w-[440px]">
              <ConstructionLines className="inset-0 h-full w-full" />
              <img
                src={mascot}
                alt=""
                width={840}
                height={840}
                className="relative h-full w-full"
              />
              <PenNote arrow="right" delay={700} rotate={-8} className="-left-6 top-10">
                {t("sketch.mascot")}
              </PenNote>
              <StickyNote rotate={4} delay={1300} className="bottom-12 -right-2 max-w-[8.5rem]">
                {t("sketch.sticky")}
              </StickyNote>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-border flex flex-wrap gap-x-14 gap-y-6">
          <ProofItem
            value={formatUsersTotal(proof.users)}
            label={t("home.proof.users")}
            loading={extensionsLoading}
            circled
          />
          <ProofItem
            value={formatCompact(proof.stars)}
            label={t("home.proof.stars")}
            loading={starsLoading}
          />
          <ProofItem
            value={formatThousands(proof.ratings)}
            label={t("home.proof.ratings")}
            loading={extensionsLoading}
          />
        </div>
      </div>
    </header>
  );
}
