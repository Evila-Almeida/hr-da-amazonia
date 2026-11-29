import { isIP } from "node:net";

/**
 * IP do visitante, usado nos limites de tentativas.
 * `headerName` precisa ser um cabeçalho que o proxy da hospedagem SOBRESCREVE (CLIENT_IP_HEADER).
 * O que não for um IP vira "local", para texto arbitrário nunca virar chave de limite.
 */
export function clientIp(headers: { get(name: string): string | null }, headerName = "x-forwarded-for") {
  const value = headers.get(headerName)?.split(",")[0].trim() ?? "";
  return isIP(value) ? value : "local";
}
