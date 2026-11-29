/** "Manaus – AM" e "Boa Vista/RR" (como estão nas unidades do site) viram "Manaus - AM", igual à lista do IBGE. */
export const unitCities = (branches: { city: string; support: string }[]) => {
  const tidy = (c: string) => c.replace(/\s*[–—/-]\s*([A-Z]{2})$/, " - $1").trim();
  const cities = branches.flatMap((b) => (b.support ? b.support.split(",") : [b.city])).map(tidy).filter((c) => / - [A-Z]{2}$/.test(c));
  return [...new Set(cities)];
};
