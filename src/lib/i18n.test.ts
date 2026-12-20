import { describe, expect, test } from "bun:test";
import { dicts } from "./i18n";

describe("i18n dictionaries", () => {
  test("en and it have the same keys", () => {
    expect(Object.keys(dicts.en).sort()).toEqual(Object.keys(dicts.it).sort());
  });

  test("hero titles are sentence case", () => {
    expect({
      "hero.title.a": dicts.en["hero.title.a"],
      "hero.title.b": dicts.en["hero.title.b"],
      "hero.title.c": dicts.en["hero.title.c"],
      "hero.logdrop.title.a": dicts.en["hero.logdrop.title.a"],
      "hero.logdrop.title.b": dicts.en["hero.logdrop.title.b"],
      "hero.logdrop.title.c": dicts.en["hero.logdrop.title.c"],
      "hero.proxy.title.a": dicts.en["hero.proxy.title.a"],
      "hero.proxy.title.b": dicts.en["hero.proxy.title.b"],
      "hero.proxy.title.c": dicts.en["hero.proxy.title.c"],
    }).toEqual({
      "hero.title.a": "Reclaim your ",
      "hero.title.b": "browser memory.",
      "hero.title.c": "",
      "hero.logdrop.title.a": "Share logs without ",
      "hero.logdrop.title.b": "going public",
      "hero.logdrop.title.c": ".",
      "hero.proxy.title.a": "Keep ",
      "hero.proxy.title.b": "secrets",
      "hero.proxy.title.c": " out of extensions.",
    });

    expect({
      "hero.title.a": dicts.it["hero.title.a"],
      "hero.title.b": dicts.it["hero.title.b"],
      "hero.title.c": dicts.it["hero.title.c"],
      "hero.logdrop.title.a": dicts.it["hero.logdrop.title.a"],
      "hero.logdrop.title.b": dicts.it["hero.logdrop.title.b"],
      "hero.logdrop.title.c": dicts.it["hero.logdrop.title.c"],
      "hero.proxy.title.a": dicts.it["hero.proxy.title.a"],
      "hero.proxy.title.b": dicts.it["hero.proxy.title.b"],
      "hero.proxy.title.c": dicts.it["hero.proxy.title.c"],
    }).toEqual({
      "hero.title.a": "Libera la ",
      "hero.title.b": "memoria del tuo browser.",
      "hero.title.c": "",
      "hero.logdrop.title.a": "Condividi i log senza ",
      "hero.logdrop.title.b": "renderli pubblici",
      "hero.logdrop.title.c": ".",
      "hero.proxy.title.a": "I ",
      "hero.proxy.title.b": "secret",
      "hero.proxy.title.c": " fuori dall'estensione.",
    });
  });

  test("no other all-caps values", () => {
    const offenders: string[] = [];
    for (const [locale, dict] of Object.entries(dicts)) {
      for (const [key, value] of Object.entries(dict)) {
        const letters = value.replace(/[^A-Za-z]/g, "");
        if (letters.length >= 4 && value === value.toUpperCase()) {
          offenders.push(`${locale}:${key}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  test("no decorative // separators", () => {
    const offenders = (["en", "it"] as const).flatMap((locale) =>
      Object.entries(dicts[locale])
        .filter(([, value]) => /(^|\s)\/\/(\s|$)/.test(value))
        .map(([key]) => `${locale}:${key}`),
    );
    expect(offenders).toEqual([]);
  });
});
