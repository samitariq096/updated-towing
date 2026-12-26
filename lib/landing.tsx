import type { ReactNode } from "react";
import type { Metadata } from "next";
import { business } from "./business";
import { businessId, websiteId, serviceArea, businessNodes } from "./structured-data";
import data from "./landing-data.json";

export type LandingPageData = {
  slug: string; lang: "fr" | "en"; route: string; label: string; h1: string;
  metaTitle: string; metaDescription: string; intro: string[];
  sections: { h2: string; paras: string[]; subs: { h3: string; paras: string[] }[] }[];
  faq: { h2: string; items: [string, string][] }; closing: string[]; images: [string, string];
  /* "For Internal Linking" names: these become links. "natural use" phrases stay plain text. */
  links: string[]; natural: string[];
};
export const landingPages = data as unknown as LandingPageData[];
export const landingBySlug = (slug: string, lang: "fr" | "en") => landingPages.find(p => p.slug === slug && p.lang === lang);

/* Every phrase that may be turned into an internal link, mapped to the page it points to. */
const aliases: Record<string, string[]> = {
  "towing-paris": ["towing paris", "towing vehicle breakdown assistance paris", "vehicle breakdown assistance paris"],
  "vehicle-recovery-94": ["vehicle recovery 94", "towing vehicle breakdown assistance departement 94 paris"],
  "vehicle-recovery-creteil": ["vehicle recovery créteil", "towing vehicle breakdown assistance services in créteil"],
  "assistance-depannage-remorquage-paris": ["assistance dépannage et remorquage à paris", "assistance dépannage automobile à paris", "remorquage à paris", "dépannage et remorquage de véhicules près de chez moi à paris", "service de dépannage et de remorquage automobile à paris"],
  "depannage-remorquage-94": ["dépannage et remorquage 94", "assistance dépannage et remorquage dans le val-de-marne (94)"],
  "depannage-remorquage-creteil": ["dépannage et remorquage créteil", "services de dépannage et de remorquage à créteil"],
  "remorquage-moto-utilitaire-paris": ["remorquage moto et utilitaire paris", "assistance dépannage et remorquage de motos, camionnettes et voitures à paris"],
  "transport-engins-lourds-paris": ["transport d'engins lourds paris", "transport d'équipements de construction et d'engins lourds à paris"],
  "transport-vehicules-paris": ["transport de véhicules paris", "services de transport et de livraison de véhicules de paris vers d'autres villes"],
  "remplacement-batterie-paris": ["remplacement batterie paris", "remplacement de batterie de voiture à paris"],
  "remplacement-pneus-paris": ["remplacement pneus paris", "services de remplacement de pneus à paris"],
  "vidange-automobile-paris": ["services de vidange automobile à paris"],
  /* Add "depannage-erreur-carburant-paris": ["dépannage erreur de carburant paris"] to the page list in landing-data.json and the links switch on by themselves. */
  "depannage-erreur-carburant-paris": ["dépannage erreur de carburant paris"],
};
const norm = (s: string) => s.toLowerCase().replace(/’/g, "'");
const exists = (slug: string) => landingPages.some(p => p.slug === slug);
const routeOf = (slug: string) => landingPages.find(p => p.slug === slug)!.route;

/* Wikipedia: exactly ONE external link per page, and no article is used on two pages.
   The first candidate whose word appears in the body text is used. fr pages -> fr.wikipedia.org, en pages -> en.wikipedia.org. */
type Wiki = { re: RegExp; id: string };
const wikiPlan: Record<string, Wiki[]> = {
  "towing-paris": [{ re: /flatbed/i, id: "Flatbed_truck" }],
  "vehicle-recovery-94": [{ re: /tow truck/i, id: "Tow_truck" }, { re: /Val-de-Marne/i, id: "Val-de-Marne" }],
  "vehicle-recovery-creteil": [{ re: /Créteil/i, id: "Cr%C3%A9teil" }],
  "assistance-depannage-remorquage-paris": [{ re: /dépanneuses?/i, id: "D%C3%A9panneuse" }, { re: /\bParis\b/, id: "Paris" }],
  "remorquage-moto-utilitaire-paris": [{ re: /\bmotos?\b/i, id: "Motocyclette" }],
  "transport-engins-lourds-paris": [{ re: /engins? de chantier/i, id: "Engin_de_chantier" }],
  "transport-vehicules-paris": [{ re: /Île-de-France/i, id: "%C3%8Ele-de-France" }],
  "remplacement-batterie-paris": [{ re: /batterie/i, id: "Batterie_d%27accumulateurs" }],
  "remplacement-pneus-paris": [{ re: /\bpneus?\b/i, id: "Pneumatique" }],
  "vidange-automobile-paris": [{ re: /huile/i, id: "Huile_moteur" }],
  "depannage-erreur-carburant-paris": [{ re: /carburant/i, id: "Carburant" }],
  "depannage-remorquage-94": [{ re: /Val-de-Marne/i, id: "Val-de-Marne" }],
  "depannage-remorquage-creteil": [{ re: /Créteil/i, id: "Cr%C3%A9teil" }],
};

const slugOfPhrase = (phrase: string) => Object.keys(aliases).find(s => aliases[s].includes(norm(phrase)));
/* Pages this page must link to = only the names listed under "For Internal Linking" in the content brief. */
export function linkTargets(page: LandingPageData) {
  const out: string[] = [];
  for (const phrase of page.links) { const s = slugOfPhrase(phrase); if (s && s !== page.slug && exists(s) && !out.includes(s)) out.push(s); }
  return out;
}
export const pageBySlug = (slug: string) => landingPages.find(p => p.slug === slug)!;

export type LinkState = { used: Set<string>; wiki: Set<string>; home: boolean; skipWiki: boolean };
export const newLinkState = (): LinkState => ({ used: new Set(), wiki: new Set(), home: false, skipWiki: false });

type Seg = { text: string } | { node: ReactNode };
type Find = (text: string) => [number, number] | null;
function splitSeg(segs: Seg[], find: Find, make: (matched: string) => ReactNode): [Seg[], boolean] {
  const out: Seg[] = []; let done = false;
  for (const seg of segs) {
    if (done || !("text" in seg)) { out.push(seg); continue; }
    const hit = find(seg.text);
    if (!hit) { out.push(seg); continue; }
    done = true;
    const [i, n] = hit;
    if (i > 0) out.push({ text: seg.text.slice(0, i) });
    out.push({ node: make(seg.text.slice(i, i + n)) });
    const rest = seg.text.slice(i + n);
    if (rest) out.push({ text: rest });
  }
  return [out, done];
}
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const flex = (s: string) => esc(s).replace(/'/g, "['’]");
const byRegex = (re: RegExp): Find => text => { const m = new RegExp(re.source, re.flags.replace("g", "")).exec(text); return m ? [m.index, m[0].length] : null; };
/* First match of an exact link phrase that is not part of a longer "natural use" phrase. */
const byPhrase = (phrase: string, natural: string[]): Find => text => {
  const re = new RegExp(flex(phrase), "gi"); let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const a = m.index, b = a + m[0].length;
    const inside = natural.some(n => {
      if (n.length <= m![0].length) return false;
      const r2 = new RegExp(flex(n), "gi"); let k: RegExpExecArray | null;
      while ((k = r2.exec(text))) if (k.index <= a && k.index + k[0].length >= b) return true;
      return false;
    });
    if (!inside) return [a, m[0].length];
  }
  return null;
};

/* Turns one paragraph into text + links. Each listed page and each Wikipedia article is linked once per page. */
export function linkify(text: string, page: LandingPageData, state: LinkState, key: string): ReactNode[] {
  let segs: Seg[] = [{ text }];
  const targets = new Set(linkTargets(page));
  /* 1. [bracket] markers written in the content: phone placeholders and listed page names */
  segs = ((): Seg[] => {
    const out: Seg[] = [];
    for (const seg of segs) {
      if (!("text" in seg)) { out.push(seg); continue; }
      let last = 0; const re = /\[([^\]]+)\]/g; let m: RegExpExecArray | null;
      while ((m = re.exec(seg.text))) {
        if (m.index > last) out.push({ text: seg.text.slice(last, m.index) });
        const inner = m[1]; const n = norm(inner);
        if (/^(numéro( de téléphone)?|phone number)$/.test(n)) out.push({ node: <a key={key + "p" + m.index} href={business.tel}>{business.phone}</a> });
        else {
          const slug = slugOfPhrase(inner);
          if (slug && targets.has(slug) && !state.used.has(slug)) { state.used.add(slug); out.push({ node: <a key={key + "b" + m.index} href={routeOf(slug)}>{inner}</a> }); }
          else out.push({ text: inner });
        }
        last = m.index + m[0].length;
      }
      if (last < seg.text.length) out.push({ text: seg.text.slice(last) });
    }
    return out;
  })();
  /* 2. the names listed under "For Internal Linking", exactly as written */
  const natural = page.natural.map(norm);
  for (const phrase of [...page.links].sort((x, y) => y.length - x.length)) {
    const s = slugOfPhrase(phrase);
    if (!s || s === page.slug || !exists(s) || state.used.has(s)) continue;
    const [next, hit] = splitSeg(segs, byPhrase(phrase, natural), m => <a key={key + s} href={routeOf(s)}>{m}</a>);
    if (hit) { segs = next; state.used.add(s); }
  }
  /* 3. link to the homepage on the company name */
  if (!state.home) {
    const [next, hit] = splitSeg(segs, byRegex(/ALF Dépannage (?:&|&amp;) Remorquage/), m => <a key={key + "home"} href="/">{m}</a>);
    if (hit) { segs = next; state.home = true; }
  }
  /* 4. the page's single Wikipedia link (kept out of the hero text) */
  if (!state.skipWiki && state.wiki.size === 0) {
    const base = page.lang === "fr" ? "https://fr.wikipedia.org/wiki/" : "https://en.wikipedia.org/wiki/";
    for (const w of wikiPlan[page.slug] || []) {
      const [next, hit] = splitSeg(segs, byRegex(w.re), m => <a key={key + w.id} className="lp-wiki" href={base + w.id} target="_blank" rel="noopener noreferrer">{m}</a>);
      if (hit) { segs = next; state.wiki.add(w.id); break; }
    }
  }
  return segs.map((seg, i) => "text" in seg ? seg.text : <span key={key + "n" + i} style={{ display: "contents" }}>{seg.node}</span>);
}

export function landingMeta(page: LandingPageData): Metadata {
  const url = business.origin ? business.origin + page.route : undefined;
  return {
    title: page.metaTitle, description: page.metaDescription,
    alternates: url ? { canonical: url } : undefined,
    robots: { index: business.indexable, follow: business.indexable },
    openGraph: { title: page.metaTitle, description: page.metaDescription, url, siteName: business.name, locale: page.lang === "fr" ? "fr_FR" : "en_GB", type: "website" },
  };
}
export function LandingSchema({ page }: { page: LandingPageData }) {
  if (!business.origin) return null;
  const origin = business.origin + "/"; const url = business.origin + page.route; const org = businessId;
  const graph: object[] = [
    ...businessNodes(),
    { "@type": ["WebPage", "FAQPage"], "@id": url + "#page", url, name: page.metaTitle, description: page.metaDescription, inLanguage: page.lang === "fr" ? "fr-FR" : "en-GB", isPartOf: { "@id": websiteId },
      breadcrumb: { "@id": url + "#breadcrumb" },
      mainEntity: page.faq.items.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
    { "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: [{ "@type": "ListItem", position: 1, name: page.lang === "fr" ? "Accueil" : "Home", item: origin }, { "@type": "ListItem", position: 2, name: page.label, item: url }] },
    { "@type": "Service", "@id": url + "#service", name: page.label, description: page.metaDescription, url, areaServed: serviceArea, provider: { "@id": org } },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }}/>;
}
