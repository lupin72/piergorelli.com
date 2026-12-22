/**
 * ⌘K command palette — also the mobile menu.
 * Loaded on first use; builds a native <dialog> once and keeps it.
 */
import { navigate } from "astro:transitions/client";
import { toggleTheme, cycleAccent, toggleGrid } from "./site";
import { EMAIL } from "../../data/site";
import { searchText } from "../../i18n/search";
import { languageOf, route, type Page } from "../../i18n/routes";

const es = languageOf(location.pathname) === "es";
const text = (en: string, spanish: string) => es ? spanish : en;
const search = text("Search pages, posts, actions", "Buscar páginas, artículos y acciones");

type Item = { label: string; hint: string; group: string; run: () => void };

let dialog: HTMLDialogElement | undefined;
let items: Item[] = [];
let filtered: Item[] = [];
let active = 0;

const go = (href: string) => () => { dialog?.close(); navigate(href); };

function page(path: Page, label: string, hash = ""): Item {
  const hint = route(path, es ? "es" : "en") + hash;
  return { group: text("Go to", "Ir a"), label, hint, run: go(hint) };
}

const action = text("Do", "Acciones");
const commands: Item[] = [
  page("/", text("Home", "Inicio")),
  page("/", text("Work", "Proyectos"), "#work"),
  page("/services/", text("Services", "Servicios")),
  page("/services/web-development-for-agencies/", text("Web development for agencies", "Desarrollo web para agencias")),
  page("/services/ai-for-agencies/", text("AI for agencies", "IA para agencias")),
  page("/services/ai-product-integration/", text("AI in products", "IA en productos")),
  page("/about/", text("About", "Sobre mí")),
  page("/blog/", "Blog"),
  page("/contact/", text("Contact", "Contacto")),
  { group: action, label: text("Toggle light / dark", "Cambiar tema claro u oscuro"), hint: text("theme", "tema"), run: toggleTheme },
  { group: action, label: text("Next accent colour", "Cambiar color de acento"), hint: text("accent", "acento"), run: cycleAccent },
  { group: action, label: text("Show the grid", "Mostrar la retícula"), hint: "⌥G", run: () => { toggleGrid(); dialog?.close(); } },
  { group: action, label: text("Copy email address", "Copiar correo"), hint: EMAIL, run: () => { navigator.clipboard?.writeText(EMAIL); dialog?.close(); } },
];

function build() {
  dialog = document.createElement("dialog");
  dialog.className = "palette";
  dialog.setAttribute("aria-label", text("Command palette", "Paleta de comandos"));
  dialog.innerHTML = `
    <div class="palette__box">
      <div class="palette__search">
        <span class="note" aria-hidden="true">⌘K</span>
        <input type="text" role="combobox" aria-label="${search}" aria-expanded="true" aria-autocomplete="list"
          aria-controls="palette-list" placeholder="${search}…" autocomplete="off" spellcheck="false" />
        <button type="button" class="note palette__close" aria-label="${text("Close", "Cerrar")} (Esc)">Esc</button>
      </div>
      <ul class="palette__list" id="palette-list" role="listbox" aria-label="${text("Results", "Resultados")}"></ul>
      <p class="sr-only" role="status" data-palette-count></p>
    </div>`;
  document.body.append(dialog);

  const input = dialog.querySelector("input")!;
  input.addEventListener("input", () => { active = 0; render(input.value); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { active = Math.min(active + 1, filtered.length - 1); e.preventDefault(); paint(); }
    else if (e.key === "ArrowUp") { active = Math.max(active - 1, 0); e.preventDefault(); paint(); }
    else if (e.key === "Enter") { filtered[active]?.run(); }
  });
  dialog.querySelector(".palette__close")!.addEventListener("click", () => dialog!.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog!.close(); });
  // Keep focus in the search: a tap on an option would move it to the dialog and drop the accent underline.
  dialog.querySelector(".palette__list")!.addEventListener("mousedown", (e) => e.preventDefault());
  dialog.querySelector(".palette__list")!.addEventListener("click", (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
    if (li) filtered[Number(li.dataset.i)]?.run();
  });

  const base = [...commands];
  const other = document.querySelector<HTMLAnchorElement>("[data-language]:not([aria-current])");
  if (other) base.push({
    group: action, label: text("Switch to Spanish", "Cambiar a inglés"), hint: text("Español", "English"),
    run: () => { dialog?.close(); other.click(); },
  });
  items = base;
  // Blog posts come from a tiny build-time index.
  fetch(es ? "/es/search.json" : "/search.json")
    .then((r) => r.json())
    .then((posts: { title: string; url: string; pillar: string }[]) => {
      if (!input.isConnected) return;
      items = [...base, ...posts.map((p) => ({ group: "Blog", label: p.title, hint: p.pillar, run: go(p.url) }))];
      render(input.value);
    })
    .catch(() => {});
}

function render(query: string) {
  const q = searchText(query);
  filtered = q ? items.filter((i) => searchText(`${i.label} ${i.hint} ${i.group}`).includes(q)) : items;
  const list = dialog!.querySelector(".palette__list")!;
  let group = "";
  list.innerHTML = filtered
    .map((item, i) => {
      const head = item.group !== group ? `<li class="note palette__group" role="presentation">${(group = item.group)}</li>` : "";
      return `${head}<li role="option" id="palette-opt-${i}" data-i="${i}"><span>${escape(item.label)}</span><span class="note">${escape(item.hint)}</span></li>`;
    })
    .join("") || `<li class="palette__empty note" role="presentation">${text("Nothing found. Try “ai” or “astro”.", "Sin resultados. Prueba con «IA» o «Astro».")}</li>`;
  const count = dialog!.querySelector("[data-palette-count]")!;
  count.textContent = q ? `${filtered.length} ${text("result", "resultado")}${filtered.length === 1 ? "" : "s"}` : "";
  paint();
}

function paint() {
  const input = dialog!.querySelector("input")!;
  input.removeAttribute("aria-activedescendant");
  dialog!.querySelectorAll<HTMLElement>("[data-i]").forEach((li) => {
    const on = Number(li.dataset.i) === active;
    li.setAttribute("aria-selected", String(on));
    if (on) {
      input.setAttribute("aria-activedescendant", li.id);
      li.scrollIntoView({ block: "nearest" });
    }
  });
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function open() {
  if (!dialog?.isConnected) build();
  if (dialog!.open) return dialog!.close();
  active = 0;
  const input = dialog!.querySelector("input")!;
  input.value = "";
  render("");
  dialog!.showModal();
  input.focus();
}
