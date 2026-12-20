import tgdChromeLight from "@/assets/tgd-chrome-light.png";
import tgdChromeDark from "@/assets/tgd-chrome-dark.png";
import tgdOptionsLight from "@/assets/tgd-options-light.png";
import tgdOptionsDark from "@/assets/tgd-options-dark.png";
import tgdPopupLight from "@/assets/tgd-popup-light.png";
import tgdPopupDark from "@/assets/tgd-popup-dark.png";

import tmsGoogle from "@/assets/tms-google.webp";
import tmsQuickActions from "@/assets/tms-quick-actions.webp";
import tmsSettings from "@/assets/tms-settings.webp";
import tmsSuspend from "@/assets/tms-suspend.webp";
import tmsSession from "@/assets/tms-session.webp";
import tmsAbout from "@/assets/tms-about.webp";
import tmsKeyboard from "@/assets/tms-keyboard.webp";

export interface Slide {
  src: string;
  alt: string;
}

const TMS_QUICK_ACTIONS: Slide = {
  src: tmsQuickActions,
  alt: "The Marvellous Suspender — Quick actions",
};

/** The Marvellous Suspender screenshots, as on its product page. */
export const TMS_SLIDES: Slide[] = [
  { src: tmsGoogle, alt: "The Marvellous Suspender — Google (light)" },
  { src: tmsSuspend, alt: "The Marvellous Suspender — Suspended tab" },
  { src: tmsSettings, alt: "The Marvellous Suspender — Settings" },
  { src: tmsSession, alt: "The Marvellous Suspender — Session management" },
  { src: tmsAbout, alt: "The Marvellous Suspender — About" },
  { src: tmsKeyboard, alt: "The Marvellous Suspender — Keyboard shortcuts" },
];

/** Home carousel: the same, with the quick actions popup second. */
export const TMS_HOME_SLIDES: Slide[] = [TMS_SLIDES[0], TMS_QUICK_ACTIONS, ...TMS_SLIDES.slice(1)];

/** The Great-er Tab Discarder screenshots (home carousel and product page). */
export const TGD_SLIDES: Slide[] = [
  { src: tgdChromeLight, alt: "The Great-er Tab Discarder — Chrome (light)" },
  { src: tgdChromeDark, alt: "The Great-er Tab Discarder — Chrome (dark)" },
  { src: tgdPopupLight, alt: "The Great-er Tab Discarder — Popup (light)" },
  { src: tgdPopupDark, alt: "The Great-er Tab Discarder — Popup (dark)" },
  { src: tgdOptionsLight, alt: "The Great-er Tab Discarder — Options (light)" },
  { src: tgdOptionsDark, alt: "The Great-er Tab Discarder — Options (dark)" },
];
