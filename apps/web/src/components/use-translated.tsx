"use client";

import { Fragment, useSyncExternalStore, type ReactNode } from "react";

/*
 * O seletor de idioma usa o Google Tradutor, que troca os textos da página por cima do React.
 * Com a tradução ligada, as animações que quebram o texto em palavras ou mudam números
 * deixam de funcionar: estes utilitários deixam esses trechos simples (ou fora da tradução).
 */

const read = () => /(?:^|;\s*)googtrans=\/pt\/(?!pt\b)\w+/.test(document.cookie);
const subscribe = () => () => {};

/** Verdadeiro quando o visitante escolheu outro idioma (a página recarrega ao trocar). */
export const isTranslatedNow = () => typeof document !== "undefined" && read();

export function useTranslated() {
  return useSyncExternalStore(subscribe, read, () => false);
}

const BRANDS = ["HR da Amazônia", "H&R da Amazônia", "HR Armazéns Gerais"];
const BRAND_RE = new RegExp(`(${BRANDS.map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");

/** Mantém o nome da empresa sem tradução ("HR da Amazônia" virava "HR from the Amazon"). */
export function protectBrand(text: string): ReactNode {
  const parts = text.split(BRAND_RE);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    BRANDS.includes(part)
      ? <span key={i} translate="no" className="notranslate">{part}</span>
      : <Fragment key={i}>{part}</Fragment>,
  );
}
