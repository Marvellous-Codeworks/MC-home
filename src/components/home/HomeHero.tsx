import { useI18n } from "@/lib/i18n";
import { CTA_PRIMARY, CTA_SECONDARY } from "@/lib/design/cta";
import { Eyebrow } from "@/components/design/Eyebrow";
import { formatCompact, formatThousands, formatUsersTotal, type Proof } from "@/lib/home-proof";
import mascot from "@/assets/suspendy-guy-success.webp";

export interface HeroProofState {
  proof: Proof;
  extensionsLoading: boolean;
  starsLoading: boolean;
}

function ProofItem({ value, label, loading }: { value: string; label: string; loading: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
        {loading ? (
          <span className="inline-block h-7 w-16 bg-muted animate-pulse rounded-sm" />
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
    <header id="hero" className="px-6 pt-20 md:pt-24 pb-20 md:pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-[1fr_1.05fr] gap-12 items-center">
          <div>
            <div className="mb-6">
              <Eyebrow>{t("hero.ext.eyebrow")}</Eyebrow>
            </div>
            <h1 className="text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
              {t("hero.title.a")}
              {t("hero.title.b")}
              {t("hero.title.c")}
            </h1>
            <p className="mt-8 text-lg text-muted-foreground max-w-[50ch] text-pretty">
              {t("hero.ext.subtitle")}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a href="/tms" className={CTA_PRIMARY}>
                {t("tms.name")}
              </a>
              <a href="/tgd" className={CTA_SECONDARY}>
                {t("tgd.name")}
              </a>
            </div>
          </div>
          <div aria-hidden className="relative hidden lg:flex items-center justify-center">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-warm opacity-50 blur-3xl dark:opacity-15" />
            <img
              src={mascot}
              alt=""
              width={840}
              height={840}
              className="relative h-[460px] w-[460px]"
            />
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-wrap gap-x-14 gap-y-6">
          <ProofItem
            value={formatUsersTotal(proof.users)}
            label={t("home.proof.users")}
            loading={extensionsLoading}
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
