import { useI18n } from "@/lib/i18n";
import { SITE_CONTAINER } from "@/lib/design/layout";
import { formatCompact, formatThousands, formatUsersTotal, type Proof } from "@/lib/home-proof";
import { Highlight } from "@/components/sketch/Highlight";
import { PenNote } from "@/components/sketch/PenNote";
import { MarkerCircle } from "@/components/sketch/MarkerCircle";
import { RobotReveal } from "@/components/sketch/RobotSketch";
import { SketchButton } from "@/components/sketch/SketchButton";
import { ROBOT_SKETCH_WAVING } from "@/components/sketch/robot-sketch-waving";
import { ROBOT_SKETCH_LOTUS } from "@/components/sketch/robot-sketch-lotus";
import mascot from "@/assets/suspendy-guy-success.webp";
import mascotWaving from "@/assets/suspendy-guy.webp";
import mascotZen from "@/assets/suspendy-guy-lotus.webp";

/** The other poses beside the front one, scaled to match the cheering one, with their line art. */
const MASCOT_POSES = [
  { src: mascotWaving, scale: 0.8, sketch: ROBOT_SKETCH_WAVING },
  { src: mascotZen, scale: 0.84, sketch: ROBOT_SKETCH_LOTUS },
];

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
      <span className="flex h-9 items-center text-3xl font-semibold leading-none tracking-[-0.02em] tabular-nums text-foreground">
        {loading ? (
          <span className="inline-block h-7 w-16 bg-muted animate-pulse rounded-sm" />
        ) : circled ? (
          <MarkerCircle delay={1100}>{value}</MarkerCircle>
        ) : value === "—" ? (
          // Missing value (e.g. GitHub rate limit): keep a number's footprint.
          <span className="inline-block min-w-[2ch] text-muted-foreground">{value}</span>
        ) : (
          value
        )}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

/** Static home hero: the extensions pitch with the totals that back it, and the mascot. */
export function HomeHero({ proof, extensionsLoading, starsLoading }: HeroProofState) {
  const { t } = useI18n();
  return (
    <header id="hero" className="pt-8 md:pt-10 pb-14 md:pb-16">
      <div className={SITE_CONTAINER}>
        <div className="grid lg:grid-cols-[1fr_1.05fr] gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
              {t("hero.title.a")}
              <Highlight delay={350}>{t("hero.title.b")}</Highlight>
              {t("hero.title.c")}
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-[50ch] text-pretty">
              {t("hero.ext.subtitle")}
            </p>
            <div className="relative mt-8 flex flex-wrap items-center gap-3 md:pb-9">
              <SketchButton href="/tms" variant="primary" delay={450}>
                {t("tms.name")}
              </SketchButton>
              <SketchButton href="/tgd" delay={600}>
                {t("tgd.name")}
              </SketchButton>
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
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-5">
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
          <div aria-hidden className="relative hidden lg:flex items-center justify-center">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-warm opacity-50 blur-3xl dark:opacity-15" />
            <RobotReveal src={mascot} poses={MASCOT_POSES} className="h-[440px] w-[440px]" />
          </div>
        </div>
      </div>
    </header>
  );
}
