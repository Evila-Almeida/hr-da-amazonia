import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// fora do Docker, as variáveis vêm do .env na raiz do monorepo
if (existsSync("../../.env")) process.loadEnvFile("../../.env");

const monorepoRoot = path.join(process.cwd(), "../..");

const nextConfig: NextConfig = {
  // a imagem Docker usa o modo "standalone"; localmente usamos "next start"
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  outputFileTracingRoot: monorepoRoot,
  turbopack: { root: monorepoRoot },
  // esconde o selo do Next.js que aparece no canto durante o desenvolvimento
  devIndicators: false,
  poweredByHeader: false,
  // envio de imagens pelo marketing (até 8 MB + folga do formulário)
  experimental: { serverActions: { bodySizeLimit: "9mb" } },
  async headers() {
    // todo o site: sem iframe de terceiros, sem adivinhação de tipo e HTTPS obrigatório (o HSTS é ignorado em http)
    const base = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
      // não limita scripts, então não afeta o Next nem o tradutor
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
    ];
    // páginas de acesso: também sem vazar o endereço para terceiros e fora dos buscadores
    const secure = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "same-origin" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];
    // a ordem importa: as regras de baixo substituem cabeçalhos repetidos
    return [
      { source: "/:path*", headers: base },
      ...["/login", "/esqueci-senha", "/redefinir-senha", "/portal/:path*"].map((source) => ({ source, headers: secure })),
    ];
  },
  // Mantém os endereços antigos do WordPress funcionando
  async redirects() {
    return [
      { source: "/testimonials/:slug", destination: "/#depoimentos", permanent: false },
      // a página da Eficácia foi retirada do site
      { source: "/eficacia", destination: "/", permanent: true },
      // a página Ambiental virou "Empresas parceiras"
      { source: "/ambiental", destination: "/empresas-parceiras", permanent: true },
      // o HR NEWS foi retirado do site
      { source: "/hr-news", destination: "/", permanent: true },
      { source: "/noticias/:slug", destination: "/", permanent: true },
      // cargas e frota saíram do portal do colaborador
      { source: "/portal/cargas/:path*", destination: "/portal", permanent: false },
      { source: "/portal/frota", destination: "/portal", permanent: false },
      // a consulta de cargas passou para o portal de rastreamento
      { source: "/rastreamento", destination: "https://portal.hr.log.br/portal/login", permanent: false },
    ];
  },
};

export default nextConfig;
