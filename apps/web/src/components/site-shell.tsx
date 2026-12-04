import "lenis/dist/lenis.css";
import { siteNav } from "@/lib/content";
import { getPartners } from "@/lib/partners";
import { getSettings } from "@/lib/settings";
import { Footer } from "./footer";
import { Header } from "./header";
import { Providers } from "./providers";
import { WhatsApp } from "./whatsapp";

/** Moldura do site público (o portal dos funcionários não usa). */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [settings, partners] = await Promise.all([getSettings(), getPartners()]);
  const menu = siteNav(partners.visible);
  return (
    <Providers>
      <Header settings={settings} nav={menu} />
      <main id="conteudo" data-site>{children}</main>
      <Footer settings={settings} nav={menu} />
      <WhatsApp contacts={settings.whatsapp} />
    </Providers>
  );
}
