/** Match Spanish titles with or without accents in the palette and the 404 search. */
export function searchText(value: string) {
  return value.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}
