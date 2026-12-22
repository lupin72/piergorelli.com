import { en } from "./en";
import { es } from "./es";
import type { Language } from "./routes";

export const messages = { en, es } satisfies Record<Language, typeof en>;
