import { Check, Languages, Monitor, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme, type ThemeChoice } from "@/lib/theme";
import { useI18n, type Locale } from "@/lib/i18n";

const THEME_ICONS: Record<ThemeChoice, typeof Sun> = { light: Sun, dark: Moon, system: Monitor };
const NEXT_THEME: Record<ThemeChoice, ThemeChoice> = {
  light: "dark",
  dark: "system",
  system: "light",
};

/** Shared look of the nav icon buttons, so theme and language sit together as a pair. */
const NAV_ICON_BUTTON =
  "inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand";

/** One button showing the current theme; each click moves to the next: light, dark, system. */
export function ThemeCycleButton({
  theme,
  onChange,
}: {
  theme: ThemeChoice;
  onChange: (next: ThemeChoice) => void;
}) {
  const { t } = useI18n();
  const Icon = THEME_ICONS[theme];
  const next = NEXT_THEME[theme];
  const label = `${t("theme.label")}: ${t(`theme.${theme}`)} → ${t(`theme.${next}`)}`;
  return (
    <button
      type="button"
      onClick={() => onChange(next)}
      aria-label={label}
      title={label}
      className={NAV_ICON_BUTTON}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
    </button>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <ThemeCycleButton theme={theme} onChange={setTheme} />;
}

const LOCALES: Locale[] = ["en", "it"];

/** Icon-only trigger; the menu lists each language by its own name, the active one checked. */
export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("lang.label")}
        title={t("lang.label")}
        className={NAV_ICON_BUTTON}
      >
        <Languages className="h-3.5 w-3.5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {LOCALES.map((code) => {
          const active = code === locale;
          return (
            <DropdownMenuItem
              key={code}
              lang={code}
              onSelect={() => setLocale(code)}
              role="menuitemradio"
              aria-checked={active}
              className="justify-between gap-6"
            >
              {t(`lang.${code}`)}
              {active ? <Check className="h-3.5 w-3.5" aria-hidden /> : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
