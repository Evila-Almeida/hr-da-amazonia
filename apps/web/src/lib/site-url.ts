/** Endereço público do site, sem barra no final. Lido em tempo de execução. */
export const siteUrl = () => (process.env.APP_URL || "https://hr.log.br").replace(/\/+$/, "");
