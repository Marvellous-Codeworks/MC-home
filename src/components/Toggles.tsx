import { Check, Languages, Monitor, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme, type ThemeChoice } from "@/lib/theme";
import { useI18n, type Locale } from "@/lib/i18n";

const themeOptions: { value: ThemeChoice; Icon: typeof Sun; key: string }[] = [
  { value: "light", Icon: Sun, key: "theme.light" },
  { value: "dark", Icon: Moon, key: "theme.dark" },
  { value: "system", Icon: Monitor, key: "theme.system" },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t("theme.label")}
      className="inline-flex items-center rounded-md border border-border bg-card p-0.5"
    >
      {themeOptions.map(({ value, Icon, key }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={active}
            title={t(key)}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-sm transition-colors ${
              active
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-3 w-3" aria-hidden />
            <span className="sr-only">{t(key)}</span>
          </button>
        );
      })}
    </div>
  );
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
        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand"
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
