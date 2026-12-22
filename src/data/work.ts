import { route, type Language } from "../i18n/routes";
import { messages } from "../i18n/messages";
/**
 * Work: named case studies where the client agreed, anonymous field reports everywhere else
 * (see docs/content-facts.md for who can be named). A field report has no client name, link or
 * screenshot, and its visual is a blueprint drawing.
 */
import coachMaiteFinch from "../assets/work/coachmaitefinch.webp";

export type Work = {
  slug: string;
  title: string;
  client: string;
  year: string;
  stack: string[];
  summary: string;
  /** Only a full case study has a page; field reports stay cards. */
  href?: string;
  /** Named clients only: the live site and a screenshot of it, shown as the live layer in WorkStage. */
  url?: string;
  shot?: ImageMetadata;
  /** Drawing for the service pages (WorkVisual). Not needed by a project shown only in the home stage. */
  visual?: "orbit" | "bars" | "audit" | "blueprint" | "tiles" | "diary" | "diagonals" | "captions" | "catalogue";
};

export function getWork(lang: Language): Work[] {
  const copy = messages[lang];
  return [
    {
      slug: "coachmaitefinch",
      title: copy.coachmaitefinchComRestyled,
      client: copy.maiteFinchPsychologistAndCoachValencia,
      year: "2026",
      stack: ["WordPress", "Sage", "GSAP", "Lenis"],
      summary: copy.everyHeadlineSharesTwoTypefacesAPlain,
      url: "https://coachmaitefinch.com",
      shot: coachMaiteFinch,
    },
    {
      slug: "retail-k",
      title: copy.aRetailSiteDrawnFromOneLetter,
      client: copy.retailThroughAnAgency,
      year: "2026",
      stack: ["WordPress", "GSAP", "Lenis"],
      summary: copy.everyDiagonalComesFromTheKIn,
      visual: "diagonals",
    },
    {
      slug: "seo-images",
      title: copy.imageSEOThatRunsEveryDay,
      client: copy.manufacturerWordPress,
      year: "2026",
      stack: [copy.claudeCode, "MCP", copy.searchConsole],
      summary: copy.searchConsoleKeywordNichesAndComputerVision,
      visual: "captions",
    },
    {
      slug: "piergorelli-com",
      title: copy.piergorelliComRedesigned,
      href: route("/work/piergorelli-com/", lang),
      client: copy.ownStudioValencia,
      year: "2026",
      stack: ["Astro", "GSAP", "WebGL"],
      summary: copy.blueprintConceptCompileIntroAndViewTransitions,
      visual: "blueprint",
    },
    {
      slug: "ceramics-wordpress",
      title: copy.wordpressSiteForACeramicsManufacturer,
      client: copy.ceramicsManufacturer,
      year: "2026",
      stack: ["WordPress", "Blockstudio", "GSAP"],
      summary: copy.customBlockstudioBlocksTheMarketingTeamCan,
      visual: "tiles",
    },
    {
      slug: "migraine-psp",
      title: copy.patientSupportProgramForMigraine,
      client: copy.healthcarePatientPlatform,
      year: "2026",
      stack: ["Laravel", "Angular", "Filament", "CI/CD"],
      summary: copy.anAngularAppThatStaysWithPatients,
      visual: "diary",
    },
  ];
}
