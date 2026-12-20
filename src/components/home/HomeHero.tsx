import { useI18n } from "@/lib/i18n";
import { SITE_CONTAINER } from "@/lib/design/layout";
import { formatCompact, formatThousands, formatUsersTotal, type Proof } from "@/lib/home-proof";
import { Highlight } from "@/components/sketch/Highlight";
import { PenNote } from "@/components/sketch/PenNote";
import { MarkerCircle } from "@/components/sketch/MarkerCircle";
import { RobotReveal, type Companion } from "@/components/sketch/RobotSketch";
import { SketchButton } from "@/components/sketch/SketchButton";
import { ROBOT_SKETCH_ALT } from "@/components/sketch/robot-sketch-alt";
import { ROBOT_SKETCH_DOCTOR } from "@/components/sketch/robot-sketch-doctor";
import { ROBOT_SKETCH_OOPS } from "@/components/sketch/robot-sketch-oops";
import { ROBOT_SKETCH_SLEEPING } from "@/components/sketch/robot-sketch-sleeping";
import { ROBOT_SKETCH_VACATION } from "@/components/sketch/robot-sketch-vacation";
import mascot from "@/assets/suspendy-guy-success.webp";
import mascotAlt from "@/assets/suspendy-guy-alt.webp";
import mascotDoctor from "@/assets/suspendy-guy-doctor.webp";
import mascotOops from "@/assets/suspendy-guy-oops.webp";
import mascotSleeping from "@/assets/suspendy-guy-sleeping.webp";
import mascotVacation from "@/assets/suspendy-guy-vacation.webp";

/**
 * The mascot's crew round the front pose (units of a 440 box, scaled to the real one; see RobotReveal):
 * each its own size and ground line, out of focus so the front pose holds the scene,
 * blurrier and a touch fainter the further back they stand. Between lg and xl the
 * hero is narrower: the cast is smaller and the companions furthest out stay hidden
 * (`from`), so nobody reaches the copy.
 */
const MASCOT_CREW: Companion[] = [
  // The doctor, just behind on the right, thermometer toward the hero.
  {
    src: mascotDoctor,
    sketch: ROBOT_SKETCH_DOCTOR,
    size: 0.66,
    x: 405,
    ground: 392,
    foot: 0.968,
    flip: true,
    blur: 0.6,
    z: 4,
  },
  // Asleep on a pillow at the hero's feet, on the left.
  {
    src: mascotSleeping,
    sketch: ROBOT_SKETCH_SLEEPING,
    size: 0.62,
    x: 30,
    ground: 400,
    foot: 0.943,
    blur: 0.9,
    z: 3,
  },
  // Behind the sleeper, scratching its head at it.
  {
    src: mascotOops,
    sketch: ROBOT_SKETCH_OOPS,
    size: 0.36,
    x: 112,
    ground: 322,
    foot: 0.995,
    flip: true,
    opacity: 0.9,
    blur: 1.5,
    from: 1280,
    z: 1,
  },
  // On holiday further back on the left, drink raised toward the hero.
  {
    src: mascotVacation,
    sketch: ROBOT_SKETCH_VACATION,
    size: 0.54,
    x: -30,
    ground: 362,
    foot: 0.952,
    flip: true,
    opacity: 0.95,
    blur: 1.2,
    from: 1100,
    z: 2,
  },
  // Hands on hips, furthest back.
  {
    src: mascotAlt,
    sketch: ROBOT_SKETCH_ALT,
    size: 0.42,
    x: 415,
    ground: 262,
    foot: 0.956,
    opacity: 0.9,
    blur: 1.5,
    from: 1280,
    z: 1,
  },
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
    <header id="hero" className="overflow-x-clip pt-8 md:pt-10 pb-14 md:pb-16">
      <div className={SITE_CONTAINER}>
        <div className="grid lg:grid-cols-[1fr_1.05fr] gap-12 items-center">
          {/* Copy above the mascot crew, which may reach behind it */}
          <div className="relative z-10">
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
            <RobotReveal
              src={mascot}
              companions={MASCOT_CREW}
              companionsFrom={1024}
              className="h-[360px] w-[360px] xl:h-[480px] xl:w-[480px]"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
